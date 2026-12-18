// Three rings set inside each other around a ball, raised on a short stand.
// Each ring lies across the others, so most of the shadows here fall on the object itself.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.5, 0.65, 0.5))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

const vec3 CENTRE = vec3(0.0, 1.5, 0.0);

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = p - CENTRE;
  d = nearer(d, vec2(sdTorus(q, 1.1, 0.09), 1.0));
  d = nearer(d, vec2(sdTorus(q.yxz, 0.85, 0.09), 1.0));
  d = nearer(d, vec2(sdTorus(q.xzy, 0.6, 0.09), 1.0));
  d = nearer(d, vec2(length(q) - 0.3, 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.0, 0.3, 0.0), 0.08, 0.3), 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.64, 0.6, 0.53));
  return Surface(vec3(0.82, 0.62, 0.3), 0.45, 0.0, vec3(0.0));
}

#include "shading"
