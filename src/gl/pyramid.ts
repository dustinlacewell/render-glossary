import { drawFullscreen, linkProgram } from './program.ts';
import { createFramebuffer, type Target } from './targets.ts';

const reduceSource = (op: 'min' | 'max'): string => `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D u_src;
out vec4 fragColor;
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy) * 2;
  vec4 a = texelFetch(u_src, c, 0);
  vec4 b = texelFetch(u_src, c + ivec2(1, 0), 0);
  vec4 d = texelFetch(u_src, c + ivec2(0, 1), 0);
  vec4 e = texelFetch(u_src, c + ivec2(1, 1), 0);
  fragColor = ${op}(${op}(a, b), ${op}(d, e));
}`;

/** Returns a function that fills the mip levels of a target: each level is the min or max of four texels below it. */
export function createPyramidBuilder(
  gl: WebGL2RenderingContext,
  op: 'min' | 'max',
  target: Target,
  width: number,
  height: number,
): () => void {
  const program = linkProgram(gl, reduceSource(op));
  const source = gl.getUniformLocation(program, 'u_src');
  const texture = target.texture;
  const framebuffers = Array.from({ length: target.levels }, (_, level) =>
    level === 0 ? null : createFramebuffer(gl, [texture], level),
  );

  return () => {
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(source, 0);
    for (let level = 1; level < framebuffers.length; level++) {
      // Read only the level below, so the texture is not read and written at once.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, level - 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, level - 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffers[level]!);
      gl.viewport(0, 0, width >> level, height >> level);
      drawFullscreen(gl);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, framebuffers.length - 1);
  };
}
