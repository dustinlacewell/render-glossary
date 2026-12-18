// A table and a mug on the ground. The table stands on four thin legs.
// Where each leg meets the ground, its shadow must start exactly at the leg.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.5, 0.7, 0.4))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.0, 0.0), vec3(1.1, 0.05, 0.7)), 1.0));
  vec3 q = vec3(abs(p.x) - 1.0, p.y - 0.475, abs(p.z) - 0.6);
  d = nearer(d, vec2(sdBox(q, vec3(0.05, 0.475, 0.05)), 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(1.9, 0.18, 0.7), 0.14, 0.18), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.3, 1.13, 0.1), vec3(0.2, 0.08, 0.28)), 2.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.64, 0.6, 0.53));
  if (id == 1) return matte(vec3(0.5, 0.33, 0.2));
  return matte(vec3(0.2, 0.45, 0.65));
}

#include "shading"
