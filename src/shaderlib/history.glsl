#include "guides"
// Light kept from the frames before. A history is three images, written by a blend pass and
// copied for the next frame:
//   light  rgb: the blended light. a: how many frames are in the blend.
//   stats  x, y: the blended brightness and its square. z: depth of the surface. w: which object.
//   face   xyz: which way the surface faced. w: the blended 1 / reach.
struct Past {
  bool found;
  vec3 light;
  float age;
  vec2 moments;
  float nearness;
};

// The history at a place between pixels: the four pixels around it, mixed by how near each is.
// With "checked", a pixel counts only if it held this same surface: the same object, at the
// depth this surface had then, facing the same way.
Past pastAt(Guide g, vec2 pixel, float depthThen, sampler2D light, sampler2D stats, sampler2D face, bool checked) {
  Past past = Past(false, vec3(0.0), 0.0, vec2(0.0), 0.0);
  vec2 at = pixel - 0.5;
  ivec2 base = ivec2(floor(at));
  vec2 f = fract(at);
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    ivec2 corner = ivec2(i & 1, i >> 1);
    ivec2 tap = base + corner;
    if (!onScreen(tap)) continue;
    vec4 s = texelFetch(stats, tap, 0);
    vec4 fc = texelFetch(face, tap, 0);
    bool same = s.z > 0.0 && int(s.w + 0.5) == g.id && abs(s.z - depthThen) < 0.05 * depthThen && dot(fc.xyz, g.n) > 0.9;
    if (checked && !same) continue;
    float w = (corner.x == 1 ? f.x : 1.0 - f.x) * (corner.y == 1 ? f.y : 1.0 - f.y);
    vec4 l = texelFetch(light, tap, 0);
    past.light += w * l.rgb;
    past.age += w * l.a;
    past.moments += w * s.xy;
    past.nearness += w * fc.w;
    total += w;
  }
  if (total < 0.01) return Past(false, vec3(0.0), 0.0, vec2(0.0), 0.0);
  past.found = true;
  past.light /= total;
  past.age /= total;
  past.moments /= total;
  past.nearness /= total;
  return past;
}
