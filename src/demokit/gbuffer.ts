import type { PassSpec } from '../demos/types.ts';

/** The targets the G-buffer pass writes. The shader chunk "gbuffer" reads them. */
export const GBUFFER = ['gcolor', 'gnormal', 'gmat', 'galbedo'];

/**
 * Builds the depth pyramid that the screen-space march reads. Place it after the G-buffer pass.
 * Red is the depth of the pixel. Green is the nearest depth of the pixel and the eight around it:
 * the march blends depth between pixel centres, so a cell's bound must cover its border pixels too.
 */
export const hizPass = (): PassSpec => ({
  target: 'hiz',
  inputs: ['gcolor'],
  mips: 'max',
  fragment: `
void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  float nearest = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      ivec2 at = clamp(pixel + ivec2(x, y), ivec2(0), ivec2(u_res) - 1);
      nearest = max(nearest, texelFetch(u_gcolor, at, 0).a);
    }
  }
  fragColor = vec4(texelFetch(u_gcolor, pixel, 0).a, nearest, 0.0, 1.0);
}`,
});

/** What a pass must list as inputs to march in screen space. */
export const SSR_INPUTS = [...GBUFFER, 'hiz'];

/** Draws a scene into the G-buffer. `defines` are GLSL lines placed before the scene. */
export const gbufferPass = (scene: string, defines = ''): PassSpec => ({
  target: GBUFFER,
  fragment: `${defines}
#include "${scene}"
#include "view"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  if (!h.hit) {
    fragColor = vec4(sky(-h.v), 0.0);
    fragColor1 = vec4(0.0);
    fragColor2 = vec4(0.0);
    fragColor3 = vec4(0.0);
    return;
  }
  fragColor = vec4(shadeDirect(h.p, h.n, h.v, h.s), 1.0 / camProject(h.p).z);
  fragColor1 = vec4(h.n, h.s.rough);
  fragColor2 = vec4(specularColor(h.s), float(h.id));
  fragColor3 = vec4(h.s.albedo * (1.0 - h.s.metal), 1.0);
}`,
});
