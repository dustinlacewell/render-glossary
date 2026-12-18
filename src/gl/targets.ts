/** A named render target: one float texture, with mip levels when it holds a pyramid. */
export interface Target {
  texture: WebGLTexture;
  levels: number;
}

/** Mip levels that halve exactly from the base size. */
export function exactMipLevels(width: number, height: number): number {
  let levels = 1;
  while (width % 2 === 0 && height % 2 === 0 && width > 1 && height > 1) {
    width /= 2;
    height /= 2;
    levels++;
  }
  return levels;
}

/**
 * A 32-bit float texture. Depth is stored in these, and 16 bits are too few for it:
 * the steps between values show up as contour lines in anything that compares depths.
 */
export function createTexture(gl: WebGL2RenderingContext, width: number, height: number, levels = 1): WebGLTexture {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA32F, width, height);
  // Smooth sampling of 32-bit floats is an extension. Without it the texture is read pixel by pixel.
  const smooth = levels === 1 && !!gl.getExtension('OES_texture_float_linear');
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.NEAREST_MIPMAP_NEAREST : smooth ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

export function createTarget(gl: WebGL2RenderingContext, width: number, height: number, mips: boolean): Target {
  const levels = mips ? exactMipLevels(width, height) : 1;
  return { texture: createTexture(gl, width, height, levels), levels };
}

/** A framebuffer that writes one mip level of each given texture. */
export function createFramebuffer(gl: WebGL2RenderingContext, textures: WebGLTexture[], level = 0): WebGLFramebuffer {
  const framebuffer = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  const attachments = textures.map((_, i) => gl.COLOR_ATTACHMENT0 + i);
  textures.forEach((texture, i) => {
    gl.framebufferTexture2D(gl.FRAMEBUFFER, attachments[i]!, gl.TEXTURE_2D, texture, level);
  });
  gl.drawBuffers(attachments);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return framebuffer;
}
