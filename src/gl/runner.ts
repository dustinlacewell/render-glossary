import { controlValue, type DemoSpec, type PassSpec, targetNames } from '../demos/types.ts';
import type { ShaderLib } from '../shaderlib/assemble.ts';
import { DEFAULT_CAMERA, startOrbit, swayedYaw, turn } from './camera.ts';
import { fragmentSource } from './fragment.ts';
import { subpixelOffset } from './jitter.ts';
import { drawFullscreen, linkProgram } from './program.ts';
import { createPyramidBuilder } from './pyramid.ts';
import { createResolver } from './resolve.ts';
import { createFramebuffer, createTarget, type Target } from './targets.ts';

/** Draws one demo into one canvas. */
export interface Runner {
  set(controlId: string, value: number): void;
  /** Move the off/on divider. 0 is the left edge, 1 is the right edge. */
  setSplit(position: number): void;
  orbit(dYaw: number, dPitch: number): void;
  render(): void;
  /** False once a still picture has all its frames averaged in. */
  wantsFrame(): boolean;
  /** True when the picture is tone-mapped light. False for a diagnostic view in display colours. */
  showsLight(): boolean;
  start(): void;
  stop(): void;
  dispose(): void;
}

/** Seconds since some start. */
export type Clock = () => number;

/** A still picture is the average of this many frames. Each frame samples a different point in every pixel. */
const AVERAGED_FRAMES = 64;

/** When a frame is drawn and where its camera looks. Every pass of one frame sees the same moment. */
interface Moment {
  seconds: number;
  yaw: number;
  pitch: number;
}

interface Pass {
  spec: PassSpec;
  program: WebGLProgram;
  location: (name: string) => WebGLUniformLocation | null;
  /** Where the pass draws. Undefined for the final pass, which draws to the resolver. */
  framebuffer?: WebGLFramebuffer;
  buildMips?: () => void;
}

function startClock(): Clock {
  const started = performance.now();
  return () => (performance.now() - started) / 1000;
}

function createContext(canvas: HTMLCanvasElement): WebGL2RenderingContext {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL2 is not available in this browser.');
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('Float render targets are not available.');
  return gl;
}

function createTargets(gl: WebGL2RenderingContext, spec: DemoSpec, width: number, height: number): Map<string, Target> {
  const targets = new Map<string, Target>();
  for (const pass of spec.passes) {
    for (const name of targetNames(pass)) targets.set(name, createTarget(gl, width, height, !!pass.mips));
  }
  return targets;
}

function uniformLookup(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const cache = new Map<string, WebGLUniformLocation | null>();
  return (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name)!;
  };
}

export function createRunner(canvas: HTMLCanvasElement, spec: DemoSpec, lib: ShaderLib, clock: Clock = startClock()): Runner {
  const gl = createContext(canvas);
  const { width, height } = canvas;
  const targets = createTargets(gl, spec, width, height);
  const resolver = createResolver(gl, width, height, lib);
  gl.bindVertexArray(gl.createVertexArray());

  const passes: Pass[] = spec.passes.map((passSpec) => {
    const program = linkProgram(gl, fragmentSource(spec, passSpec, lib));
    const owned = targetNames(passSpec).map((name) => targets.get(name)!);
    const mipTarget = passSpec.mips ? owned[0] : undefined;
    return {
      spec: passSpec,
      program,
      location: uniformLookup(gl, program),
      framebuffer: owned.length ? createFramebuffer(gl, owned.map((target) => target.texture)) : undefined,
      buildMips: mipTarget && createPyramidBuilder(gl, passSpec.mips!, mipTarget, width, height),
    };
  });

  const values = new Map(spec.controls.map((control) => [control.id, controlValue(control)]));
  const camera = spec.camera ?? DEFAULT_CAMERA;
  const moving = !!spec.animate || !!camera.sway;
  let orbit = startOrbit(camera);
  let split = 0.5;
  /** Frames drawn since the last change. It seeds the random numbers. */
  let frame = 0;
  /** Frames now in the average. */
  let averaged = 0;
  let jitter: [number, number] = [0, 0];
  let raf = 0;
  let now: Moment = { seconds: 0, yaw: orbit.yaw, pitch: orbit.pitch };
  /** The moment of the frame before. A pass that keeps history uses it to find where a pixel was. */
  let before: Moment | undefined;

  /** A still picture starts its average again. A moving picture keeps its count, so its random numbers go on. */
  const restart = (): void => {
    if (!moving) frame = 0;
    averaged = 0;
  };

  /** A picture that does not move is averaged over many frames. A demo can switch that off with a control. */
  const averages = (): boolean =>
    !moving && !spec.single && (spec.averageWhile === undefined || (values.get(spec.averageWhile) ?? 0) > 0.5);

  /** A single-frame demo is drawn once after each change, then left alone. */
  const wantsFrame = (): boolean => (spec.single ? frame === 0 : !averages() || averaged < AVERAGED_FRAMES);

  function setUniforms(pass: Pass): void {
    const last = before ?? now;
    gl.uniform2f(pass.location('u_res'), width, height);
    gl.uniform1f(pass.location('u_time'), now.seconds);
    gl.uniform1f(pass.location('u_prevTime'), last.seconds);
    gl.uniform2f(pass.location('u_prevCam'), last.yaw, last.pitch);
    gl.uniform1f(pass.location('u_frame'), frame);
    gl.uniform2f(pass.location('u_jitter'), ...jitter);
    gl.uniform2f(pass.location('u_cam'), now.yaw, now.pitch);
    gl.uniform3f(pass.location('u_camTarget'), ...camera.target);
    gl.uniform1f(pass.location('u_camDist'), camera.distance);
    gl.uniform1f(pass.location('u_camFocal'), camera.focal);
    gl.uniform1f(pass.location('u_split'), spec.compare ? split : 0);
    for (const [id, value] of values) {
      if (id === spec.compare?.control) {
        gl.uniform1f(pass.location(`u_${id}_off`), spec.compare.off);
        gl.uniform1f(pass.location(`u_${id}_on`), value);
      } else {
        gl.uniform1f(pass.location(`u_${id}`), value);
      }
    }
    (pass.spec.inputs ?? []).forEach((name, unit) => {
      const target = targets.get(name);
      if (!target) throw new Error(`Pass reads unknown target "${name}"`);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.uniform1i(pass.location(`u_${name}`), unit);
    });
  }

  function drawPass(pass: Pass): void {
    gl.useProgram(pass.program);
    setUniforms(pass);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pass.framebuffer ?? resolver.frame);
    gl.viewport(0, 0, width, height);
    drawFullscreen(gl);
    pass.buildMips?.();
  }

  function render(): void {
    const average = averages();
    const seconds = clock();
    now = { seconds, yaw: swayedYaw(orbit, camera, seconds), pitch: orbit.pitch };
    jitter = average ? subpixelOffset(averaged) : [0, 0];
    passes.forEach(drawPass);
    before = now;
    resolver.resolve(average ? 1 / (averaged + 1) : 1);
    averaged = average ? averaged + 1 : 0;
    frame++;
  }

  function tick(): void {
    if (wantsFrame()) render();
    raf = requestAnimationFrame(tick);
  }

  return {
    set(controlId, value) {
      values.set(controlId, value);
      restart();
    },
    orbit(dYaw, dPitch) {
      orbit = turn(orbit, dYaw, dPitch, camera);
      restart();
    },
    setSplit(position) {
      split = position;
      restart();
    },
    render,
    wantsFrame,
    showsLight: () => resolver.showsLight(),
    start() {
      if (!raf) raf = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
