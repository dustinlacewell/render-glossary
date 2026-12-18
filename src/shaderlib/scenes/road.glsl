// A long road between two rows of pillars, with a small crate and three thin stakes near the start.
// It runs from right under the camera to far away, which one shadow map cannot cover well.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.5, 0.6, 0.3))
#endif
#define GROUND_Y 0.0
#define FAR 140.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = vec3(abs(p.x) - 2.4, p.y - 1.4, p.z);
  q.z -= 4.0 * clamp(round(q.z / 4.0), -16.0, 0.0);
  d = nearer(d, vec2(sdBox(q, vec3(0.3, 1.4, 0.3)), 1.0));
  vec3 c = p - vec3(0.5, 0.2, 1.6);
  c.xz = mat2(0.9, -0.44, 0.44, 0.9) * c.xz;
  d = nearer(d, vec2(sdBox(c, vec3(0.2)) - 0.01, 2.0));
  vec3 s = p - vec3(-0.9, 0.35, 2.2);
  s.x -= 0.3 * clamp(round(s.x / 0.3), 0.0, 2.0);
  d = nearer(d, vec2(sdCylinder(s, 0.02, 0.35), 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(mix(vec3(0.5, 0.48, 0.44), vec3(0.6, 0.57, 0.52), checker(p.xz * 0.5)));
  if (id == 1) return matte(vec3(0.76, 0.72, 0.64));
  if (id == 2) return matte(vec3(0.75, 0.3, 0.22));
  return matte(vec3(0.25, 0.25, 0.28));
}

#include "shading"
