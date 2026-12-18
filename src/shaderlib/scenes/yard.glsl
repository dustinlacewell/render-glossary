// A sunny yard: an arch, a thin pole, a crate and a ball. Their shapes give shadows with straight edges,
// thin lines and curves. "moved" shifts the ball, for demos where something moves.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.55, 0.6, 0.45))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec3 moved = vec3(0.0);

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = vec3(abs(p.x) - 0.9, p.y - 0.9, p.z);
  d = nearer(d, vec2(sdBox(q, vec3(0.15, 0.9, 0.15)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.92, 0.0), vec3(1.25, 0.14, 0.2)), 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.2, 1.2, -1.7), 0.05, 1.2), 2.0));
  vec3 c = p - vec3(-2.0, 0.35, 0.9);
  c.xz = mat2(0.87, -0.5, 0.5, 0.87) * c.xz;
  d = nearer(d, vec2(sdBox(c, vec3(0.35)) - 0.01, 3.0));
  d = nearer(d, vec2(length(p - vec3(1.9, 0.4, 1.0) - moved) - 0.4, 4.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.6, 0.57, 0.5));
  if (id == 1) return matte(vec3(0.78, 0.74, 0.66));
  if (id == 2) return matte(vec3(0.3, 0.3, 0.33));
  if (id == 3) return matte(vec3(0.7, 0.5, 0.3));
  return matte(vec3(0.75, 0.25, 0.2));
}

#include "shading"
