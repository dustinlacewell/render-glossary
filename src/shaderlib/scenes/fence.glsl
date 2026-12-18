// A picket fence and a tall pole, lit from behind so their shadows run toward the camera.
// A shadow that starts at the ground and ends far from its caster shows how a shadow softens with distance.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.25, 0.45, -0.85))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = p - vec3(0.0, 0.6, -1.0);
  q.x -= 0.32 * clamp(round(q.x / 0.32), -9.0, 9.0);
  d = nearer(d, vec2(sdBox(q, vec3(0.07, 0.6, 0.02)), 1.0));
  vec3 rail = p - vec3(0.0, 0.0, -1.05);
  rail.y = abs(rail.y - 0.65) - 0.3;
  d = nearer(d, vec2(sdBox(rail, vec3(3.0, 0.04, 0.02)), 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(-1.6, 1.6, -1.6), 0.06, 1.6), 2.0));
  d = nearer(d, vec2(length(p - vec3(-1.6, 3.3, -1.6)) - 0.22, 2.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.62, 0.58, 0.5));
  if (id == 1) return matte(vec3(0.85, 0.83, 0.78));
  return matte(vec3(0.35, 0.3, 0.28));
}

#include "shading"
