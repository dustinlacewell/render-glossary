// One flat wall on flat ground. The wall has no geometry detail at all.
// Demos paint a brick material on it, to show what a material's own maps add.
// Define SUN_DIR before the include to move the sun.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.6, 0.5, 0.6))
#endif
#define SUN_COL vec3(2.6, 2.4, 2.1)
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.0, -0.5), vec3(6.0, 2.0, 0.5)), 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.5, 0.48, 0.44));
  return matte(vec3(0.62, 0.3, 0.22));
}

#include "shading"
