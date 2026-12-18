// One bar that hangs over open ground. BAR_HEIGHT sets how high.
// Its shadow has one long straight edge, which is all a penumbra needs.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.75, 0.6, 0.0))
#endif
#ifndef BAR_HEIGHT
#define BAR_HEIGHT 1.2
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, BAR_HEIGHT, 0.0), vec3(0.9, 0.05, 2.4)), 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.7, 0.67, 0.6));
  return matte(vec3(0.3, 0.4, 0.55));
}

#include "shading"
