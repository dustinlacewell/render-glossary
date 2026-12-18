// Three panes of coloured glass and one solid post, standing in the sun.
// The post blocks light. The glass only tints it.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.35, 0.55, -0.75))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

float pane(vec3 p, float x) { return sdBox(p - vec3(x, 0.9, -0.6), vec3(0.5, 0.9, 0.02)); }

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(pane(p, -1.3), 1.0));
  d = nearer(d, vec2(pane(p, 0.0), 2.0));
  d = nearer(d, vec2(pane(p, 1.3), 3.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(2.4, 0.9, -0.6), 0.1, 0.9), 4.0));
  return d;
}

// What colour of light a material lets through. Black for anything solid.
vec3 tintOf(int id) {
  if (id == 1) return vec3(0.9, 0.2, 0.15);
  if (id == 2) return vec3(0.2, 0.8, 0.3);
  if (id == 3) return vec3(0.2, 0.35, 0.95);
  return vec3(0.0);
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.7, 0.67, 0.6));
  if (id == 4) return matte(vec3(0.3, 0.3, 0.33));
  return Surface(tintOf(id) * 0.6, 0.15, 0.0, vec3(0.0));
}

#include "shading"
