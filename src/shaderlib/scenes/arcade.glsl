// A walk in the shade of a tall house wall. In front of the walk the ground is in full sun.
// That ground is painted red at the left end and green in the middle. A deep roof covers the right end.
// A ball starts at the left end of the walk, and "moved" rolls it along.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(-0.3, 0.75, -0.6))
#endif
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

#define ARCADE_BALL 3
const vec3 ARCADE_START = vec3(-3.6, 0.4, 0.3);
vec3 moved = vec3(0.0);

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.5, -1.15), vec3(6.0, 1.5, 0.15)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(3.6, 2.6, 1.15), vec3(2.0, 0.1, 2.35)), 2.0));
  vec3 post = vec3(abs(p.x - 3.6) - 1.9, p.y - 1.25, p.z - 3.4);
  d = nearer(d, vec2(sdBox(post, vec3(0.08, 1.25, 0.08)), 2.0));
  d = nearer(d, vec2(length(p - ARCADE_START - moved) - 0.4, 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) {
    bool painted = p.z > 1.4 && p.z < 5.0 && p.x > -6.0 && p.x < 1.6;
    return matte(!painted ? vec3(0.7, 0.69, 0.66) : p.x < -1.2 ? vec3(0.85, 0.15, 0.1) : vec3(0.2, 0.62, 0.25));
  }
  if (id == 2) return matte(vec3(0.45, 0.4, 0.36));
  return matte(vec3(0.84, 0.83, 0.8));
}

#include "shading"
