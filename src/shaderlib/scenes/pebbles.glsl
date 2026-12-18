// Ground strewn with pebbles, a few twigs and one crate, under a low sun.
// The pebbles are a few centimetres across: smaller than a texel of an ordinary shadow map.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.6, 0.42, 0.5))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  // One pebble in each cell of a grid, pushed off centre by a random amount.
  vec2 cell = clamp(round(p.xz / 0.3), vec2(-9.0), vec2(9.0));
  vec2 push = (hash22(cell + 31.0) - 0.5) * 0.16;
  // Most are small. A few are large.
  float pick = hash12(cell);
  float size = mix(0.01, 0.07, pick * pick * pick);
  vec3 q = vec3(p.x - cell.x * 0.3 - push.x, p.y - size * 0.7, p.z - cell.y * 0.3 - push.y);
  d = nearer(d, vec2(length(q) - size, 1.0));
  vec3 t = p - vec3(-0.5, 0.012, 0.9);
  t.xz = mat2(0.8, -0.6, 0.6, 0.8) * t.xz;
  d = nearer(d, vec2(sdBox(t, vec3(0.45, 0.012, 0.012)), 2.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.9, 0.2, -0.2), 0.012, 0.2), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.5, 0.3, -1.0), vec3(0.3)) - 0.01, 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.62, 0.57, 0.48));
  if (id == 1) return matte(vec3(0.45, 0.44, 0.42) * (0.7 + 0.6 * hash12(round(p.xz / 0.3))));
  if (id == 2) return matte(vec3(0.35, 0.25, 0.15));
  return matte(vec3(0.7, 0.5, 0.3));
}

#include "shading"
