// A low wall, and a board high on a pole between the wall and the sun.
// The board's shadow starts inside the wall's shadow and runs out past it. Inside, the shadow map
// holds two blockers at two very different depths side by side: the far board and the near wall.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.25, 0.7, 1.0))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 0.6, 0.0), vec3(3.4, 0.6, 0.08)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.07, 3.0, 2.6), vec3(0.55, 0.04, 1.1)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.07, 1.5, 2.6), vec3(0.04, 1.5, 0.04)), 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.66, 0.63, 0.56));
  if (id == 1) return matte(vec3(0.3, 0.5, 0.68));
  if (id == 2) return matte(vec3(0.75, 0.3, 0.22));
  return matte(vec3(0.42, 0.4, 0.42));
}

#include "shading"
