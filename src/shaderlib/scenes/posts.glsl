// Things that stand alone on open ground: three posts, a crate, a ball and a signboard.
// Each one's shadow starts exactly where it meets the ground, with nothing else to hide the join.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.55, 0.6, 0.4))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdCylinder(p - vec3(-1.6, 0.9, -0.6), 0.07, 0.9), 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(-0.5, 0.6, -1.0), 0.07, 0.6), 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.6, 0.35, -0.7), 0.07, 0.35), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.6, 0.3, 0.3), vec3(0.3)) - 0.01, 2.0));
  d = nearer(d, vec2(length(p - vec3(0.2, 0.3, 0.8)) - 0.3, 3.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.3, 0.45, 0.9), vec3(0.5, 0.45, 0.02)), 4.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.64, 0.6, 0.53));
  if (id == 1) return matte(vec3(0.5, 0.33, 0.2));
  if (id == 2) return matte(vec3(0.7, 0.5, 0.3));
  if (id == 3) return matte(vec3(0.75, 0.25, 0.2));
  return matte(vec3(0.2, 0.45, 0.65));
}

#include "shading"
