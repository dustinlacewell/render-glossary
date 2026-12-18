// A deep porch: a flat roof on three posts against a house wall, with a bench and a ball under it.
// There is no sun. The sky is the only light, and a demo sets its colours.
#ifndef SUN_COL
#define SUN_COL vec3(0.0)
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.6, -1.65), vec3(4.0, 1.6, 0.15)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.55, 0.2), vec3(3.2, 0.1, 1.75)), 2.0));
  vec3 post = vec3(p.x - 3.0 * clamp(round(p.x / 3.0), -1.0, 1.0), p.y - 1.225, p.z - 1.75);
  d = nearer(d, vec2(sdBox(post, vec3(0.1, 1.225, 0.1)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.2, 0.25, -0.9), vec3(0.9, 0.25, 0.3)), 3.0));
  d = nearer(d, vec2(length(p - vec3(1.3, 0.4, -0.3)) - 0.4, 4.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.62, 0.6, 0.56));
  if (id == 1) return matte(vec3(0.75, 0.72, 0.66));
  if (id == 2) return matte(vec3(0.5, 0.42, 0.36));
  if (id == 3) return matte(vec3(0.55, 0.38, 0.24));
  return matte(vec3(0.82, 0.81, 0.78));
}

#include "shading"
