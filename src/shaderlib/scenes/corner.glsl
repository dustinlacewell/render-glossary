// A tall coloured wall in full sun, with a white ball and a white crate on pale ground in front of it.
// A demo may set WALL_COLOUR first.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.35, 0.6, 0.7))
#endif
#ifndef WALL_COLOUR
#define WALL_COLOUR vec3(0.85, 0.13, 0.1)
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.6, -1.15), vec3(3.2, 1.6, 0.15)), 1.0));
  d = nearer(d, vec2(length(p - vec3(-0.8, 0.5, 0.0)) - 0.5, 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.0, 0.4, 0.1), vec3(0.4)) - 0.01, 2.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 1) return matte(WALL_COLOUR);
  return matte(vec3(0.78, 0.77, 0.74));
}

#include "shading"
