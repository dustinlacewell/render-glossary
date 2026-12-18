// Headless check page. It compiles every demo, draws it, and moves every control.
// `tools/check-demos.ts` opens this page and reads `window.__results`.
import { demos } from './demos/registry.ts';
import { DEMO_HEIGHT, DEMO_WIDTH } from './demos/size.ts';
import { type Control, controlValue, type DemoSpec } from './demos/types.ts';
import { createRunner, type Runner } from './gl/runner.ts';
import { shaderLib } from './shaderlib/lib.ts';

interface Result {
  id: string;
  error?: string;
  /** Mean and spread of the brightness of the final picture, 0..255. */
  mean?: number;
  spread?: number;
  /** Controls that did not change the picture at any of their values. */
  deadControls?: string[];
  /** Share of the picture that is pure white, 0..1. A large share means the light levels are too high. */
  clipped?: number;
  /** Seconds to compile the demo and draw every picture of this check. */
  seconds: number;
}

const FRAMES = 3;
/** Mean difference per channel, 0..255, below which two pictures count as the same. */
const SAME_PICTURE = 0.02;

function readPicture(canvas: HTMLCanvasElement): Uint8Array {
  const gl = canvas.getContext('webgl2')!;
  const pixels = new Uint8Array(DEMO_WIDTH * DEMO_HEIGHT * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.readPixels(0, 0, DEMO_WIDTH, DEMO_HEIGHT, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  return pixels;
}

function brightness(pixels: Uint8Array): { mean: number; spread: number } {
  let sum = 0;
  let squares = 0;
  const count = pixels.length / 4;
  for (let i = 0; i < pixels.length; i += 4) {
    const luma = (pixels[i]! + pixels[i + 1]! + pixels[i + 2]!) / 3;
    sum += luma;
    squares += luma * luma;
  }
  const mean = sum / count;
  return { mean, spread: Math.sqrt(Math.max(0, squares / count - mean * mean)) };
}

/** A channel at or above this has lost its colour to the tone curve. A glow five times too strong lands at 253. */
const WHITE = 245;

function clippedShare(pixels: Uint8Array): number {
  let white = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i]! >= WHITE && pixels[i + 1]! >= WHITE && pixels[i + 2]! >= WHITE) white++;
  }
  return white / (pixels.length / 4);
}

function difference(a: Uint8Array, b: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i]! - b[i]!);
  return sum / a.length;
}

/** The other values a control can take, to test that it does something. */
function otherValues(control: Control): number[] {
  if (control.kind === 'toggle') return [Number(!control.value)];
  if (control.kind === 'slider') return [control.min, control.max].filter((v) => v !== control.value);
  return control.options.map((_, index) => index).filter((index) => index !== control.value);
}

function draw(canvas: HTMLCanvasElement, runner: Runner, spec: DemoSpec, change?: [string, number]): Uint8Array {
  for (const control of spec.controls) runner.set(control.id, controlValue(control));
  if (change) runner.set(...change);
  for (let frame = 0; frame < FRAMES; frame++) runner.render();
  return readPicture(canvas);
}

function check(id: string): Result {
  const started = performance.now();
  const seconds = (): number => (performance.now() - started) / 1000;
  const spec = demos[id]!;
  const canvas = document.createElement('canvas');
  canvas.width = DEMO_WIDTH;
  canvas.height = DEMO_HEIGHT;
  try {
    const runner = createRunner(canvas, spec, shaderLib);
    const base = draw(canvas, runner, spec);
    // A diagnostic view is white on purpose. Only a picture of light can be burnt out.
    const clipped = runner.showsLight() ? clippedShare(base) : 0;
    const deadControls = spec.controls
      .filter((control) =>
        otherValues(control).every((value) => difference(base, draw(canvas, runner, spec, [control.id, value])) < SAME_PICTURE),
      )
      .map((control) => control.id);
    const glError = canvas.getContext('webgl2')!.getError();
    runner.dispose();
    return { id, ...brightness(base), clipped, deadControls, error: glError ? `GL error ${glError}` : undefined, seconds: seconds() };
  } catch (error) {
    return { id, error: error instanceof Error ? error.message : String(error), seconds: seconds() };
  }
}

(window as unknown as { __results: Result[] }).__results = Object.keys(demos).sort().map(check);
