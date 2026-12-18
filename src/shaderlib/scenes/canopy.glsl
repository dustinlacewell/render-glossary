// A wide canopy on four posts, with a ball and a crate under it and a second ball in the open.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.4, 0.8, 0.35))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.5, 0.0), vec3(2.3, 0.05, 1.6)), 1.0));
  vec3 q = vec3(abs(p.x) - 2.15, p.y - 1.25, abs(p.z) - 1.45);
  d = nearer(d, vec2(sdBox(q, vec3(0.06, 1.25, 0.06)), 1.0));
  d = nearer(d, vec2(length(p - vec3(0.6, 0.45, 1.1)) - 0.45, 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.9, 0.4, 1.3), vec3(0.4)) - 0.01, 3.0));
  d = nearer(d, vec2(length(p - vec3(3.6, 0.4, 2.2)) - 0.4, 2.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.66, 0.63, 0.56));
  if (id == 1) return matte(vec3(0.42, 0.4, 0.42));
  if (id == 2) return matte(vec3(0.75, 0.3, 0.22));
  return matte(vec3(0.3, 0.5, 0.68));
}

#include "shading"
