// Open ground with a block and a ball, under a low sun. Light that skims a surface is the hard case
// for a shadow map: one texel of the map stretches over a long strip of ground.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.85, 0.28, 0.4))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = p - vec3(0.4, 0.5, -0.3);
  q.xz = mat2(0.9, -0.44, 0.44, 0.9) * q.xz;
  d = nearer(d, vec2(sdBox(q, vec3(0.5)) - 0.01, 1.0));
  d = nearer(d, vec2(length(p - vec3(-1.2, 0.45, 0.6)) - 0.45, 2.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.66, 0.63, 0.57));
  if (id == 1) return matte(vec3(0.3, 0.5, 0.7));
  return matte(vec3(0.75, 0.4, 0.25));
}

#include "shading"
