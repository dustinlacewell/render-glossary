import { type Control, type DemoSpec, type PassSpec, targetNames } from '../demos/types.ts';
import { resolveIncludes, type ShaderLib } from '../shaderlib/assemble.ts';

const STANDARD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform vec2 u_res;
uniform float u_time;
uniform float u_frame;
uniform vec2 u_cam;
uniform float u_prevTime;
uniform vec2 u_prevCam;
uniform vec2 u_jitter;
uniform vec3 u_camTarget;
uniform float u_camDist;
uniform float u_camFocal;
uniform float u_split;
`;

const outputName = (index: number): string => (index === 0 ? 'fragColor' : `fragColor${index}`);

/**
 * A control is one uniform. The compared control is two: it reads its "off" value left of
 * the divider and its own value right of it, so every pass sees the split with no extra code.
 */
function controlDeclaration(control: Control, compared: boolean): string {
  const name = `u_${control.id}`;
  if (!compared) return `uniform float ${name};`;
  return [
    `uniform float ${name}_off;`,
    `uniform float ${name}_on;`,
    `#define ${name} (gl_FragCoord.x < u_split * u_res.x ? ${name}_off : ${name}_on)`,
  ].join('\n');
}

/** The full fragment shader of one pass: standard uniforms, controls, inputs, outputs, body. */
export function fragmentSource(spec: DemoSpec, pass: PassSpec, lib: ShaderLib): string {
  const controls = spec.controls.map((c) => controlDeclaration(c, c.id === spec.compare?.control));
  const inputs = (pass.inputs ?? []).map((name) => `uniform sampler2D u_${name};`);
  const outputCount = Math.max(1, targetNames(pass).length);
  const outputs = Array.from({ length: outputCount }, (_, i) => `layout(location=${i}) out vec4 ${outputName(i)};`);
  const declarations = [...controls, ...inputs, ...outputs].join('\n');
  return `${STANDARD}${declarations}\n${resolveIncludes(pass.fragment, lib)}`;
}
