#include "guides"
// One step of the "with holes" filter. Each step reads 25 pixels, as a 5 by 5 blur does, but
// spaced "stride" pixels apart. Steps with strides 1, 2, 4, 8, 16 reach as far as a 65 pixel
// blur for the cost of 125 reads.
// "source" holds light in rgb and how unsure that light is (its variance) in a.
// "stop" sets how strongly a change in brightness stops the blur. It is measured against the
// variance: where the light is noisy the blur passes, and where it is settled an edge holds.
// Zero switches that test off. "scale" stretches the spacing, for a filter that changes its
// reach from pixel to pixel.
const float ATROUS_KERNEL[3] = float[3](0.375, 0.25, 0.0625);

vec4 atrousStep(sampler2D source, ivec2 here, int stride, float stop, float scale) {
  vec4 centre = texelFetch(source, here, 0);
  Guide g = guideAt(here);
  if (!g.hit) return centre;
  // The variance of one pixel is itself noisy. A look at the pixels around steadies it.
  float variance = 0.0;
  float weights = 0.0;
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++) {
      ivec2 at = here + ivec2(x, y);
      if (!onScreen(at)) continue;
      float w = ATROUS_KERNEL[abs(x)] * ATROUS_KERNEL[abs(y)];
      variance += w * texelFetch(source, at, 0).a;
      weights += w;
    }
  float unsure = stop * sqrt(max(variance / weights, 0.0)) + 1e-3;
  float brightness = luma(centre.rgb);
  float own = ATROUS_KERNEL[0] * ATROUS_KERNEL[0];
  vec3 light = own * centre.rgb;
  float spread = own * own * centre.a;
  float total = own;
  for (int y = -2; y <= 2; y++)
    for (int x = -2; x <= 2; x++) {
      if (x == 0 && y == 0) continue;
      ivec2 at = here + ivec2(round(vec2(x, y) * float(stride) * scale));
      if (!onScreen(at) || at == here) continue;
      float w = ATROUS_KERNEL[abs(x)] * ATROUS_KERNEL[abs(y)] * alike(g, guideAt(at));
      vec4 other = texelFetch(source, at, 0);
      if (stop > 0.0) w *= exp(-abs(luma(other.rgb) - brightness) / unsure);
      light += w * other.rgb;
      spread += w * w * other.a;
      total += w;
    }
  return vec4(light / total, spread / (total * total));
}
