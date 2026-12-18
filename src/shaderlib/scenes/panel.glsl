// A thin garden wall with the sun behind it. The camera looks at its shaded side.
// The wall is four centimetres thick: thin enough for a careless shadow bias to reach through it.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.25, 0.5, -0.83))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.1, 0.0), vec3(2.6, 1.1, 0.02)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.2, 0.3, 0.9), vec3(0.3)) - 0.01, 2.0));
  d = nearer(d, vec2(length(p - vec3(0.9, 0.3, 1.2)) - 0.3, 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.64, 0.6, 0.53));
  if (id == 1) return matte(vec3(0.8, 0.77, 0.7));
  if (id == 2) return matte(vec3(0.7, 0.5, 0.3));
  return matte(vec3(0.3, 0.5, 0.68));
}

#include "shading"
