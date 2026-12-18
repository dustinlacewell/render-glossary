// Two walls face each other across a narrow alley. The sun clears the low blue wall and lights the tall
// yellow one. The ground between them is in the blue wall's shadow, so only bounced light reaches it.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.7, 0.6, 0.15))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(-1.75, 1.6, 0.0), vec3(0.15, 1.6, 2.8)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.75, 1.25, 0.0), vec3(0.15, 1.25, 2.8)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.5, 0.35, -0.6), vec3(0.35)) - 0.01, 3.0));
  d = nearer(d, vec2(length(p - vec3(-0.5, 0.4, 0.8)) - 0.4, 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 1) return matte(vec3(0.85, 0.65, 0.12));
  if (id == 2) return matte(vec3(0.15, 0.3, 0.7));
  if (id == 3) return matte(vec3(0.8, 0.8, 0.78));
  return matte(vec3(0.7, 0.7, 0.7));
}

#include "shading"
