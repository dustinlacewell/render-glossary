import { resolveIncludes, type ShaderLib } from '../shaderlib/assemble.ts';
import { drawFullscreen, linkProgram } from './program.ts';
import { createFramebuffer, createTexture } from './targets.ts';

/**
 * The last stage of every demo. A demo draws light, not display colour.
 * This stage averages frames, turns the average into display colour, and puts it on the canvas.
 */
export interface Resolver {
  /** Where a demo's final pass draws. */
  frame: WebGLFramebuffer;
  /** Blend the drawn frame into the average and show the average. A weight of 1 replaces the average. */
  resolve(weight: number): void;
  /** True when the picture is light that was tone mapped. False for a diagnostic view in display colours. */
  showsLight(): boolean;
}

const HEADER = `#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 fragColor;
`;

// A broken pixel must not poison the average, so it is dropped here.
const BLEND = `${HEADER}
uniform sampler2D u_frame;
uniform sampler2D u_average;
uniform float u_weight;
void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  vec4 fresh = texelFetch(u_frame, pixel, 0);
  if (any(isnan(fresh)) || any(isinf(fresh))) fresh = vec4(0.0, 0.0, 0.0, 1.0);
  fragColor = mix(texelFetch(u_average, pixel, 0), fresh, u_weight);
}`;

// Alpha says what the demo drew: 1 is light, which is tone mapped. 0 is a display colour, shown as it is.
const PRESENT = `${HEADER}
#include "common"
uniform sampler2D u_average;
void main() {
  vec4 c = texelFetch(u_average, ivec2(gl_FragCoord.xy), 0);
  fragColor = vec4(c.a > 0.5 ? tonemap(c.rgb) : c.rgb, 1.0);
}`;

export function createResolver(gl: WebGL2RenderingContext, width: number, height: number, lib: ShaderLib): Resolver {
  const frameTexture = createTexture(gl, width, height);
  const frame = createFramebuffer(gl, [frameTexture]);
  const averages = [createTexture(gl, width, height), createTexture(gl, width, height)];
  const averageBuffers = averages.map((texture) => createFramebuffer(gl, [texture]));
  const blend = linkProgram(gl, BLEND);
  const present = linkProgram(gl, resolveIncludes(PRESENT, lib));
  let current = 0;

  const bind = (unit: number, texture: WebGLTexture, program: WebGLProgram, name: string): void => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  };

  return {
    frame,
    resolve(weight) {
      const next = 1 - current;
      gl.viewport(0, 0, width, height);

      gl.useProgram(blend);
      bind(0, frameTexture, blend, 'u_frame');
      bind(1, averages[current]!, blend, 'u_average');
      gl.uniform1f(gl.getUniformLocation(blend, 'u_weight'), weight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, averageBuffers[next]!);
      drawFullscreen(gl);
      current = next;

      gl.useProgram(present);
      bind(0, averages[current]!, present, 'u_average');
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      drawFullscreen(gl);
    },
    showsLight() {
      const pixel = new Float32Array(4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, averageBuffers[current]!);
      gl.readPixels(width >> 1, height >> 1, 1, 1, gl.RGBA, gl.FLOAT, pixel);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return pixel[3]! > 0.5;
    },
  };
}
