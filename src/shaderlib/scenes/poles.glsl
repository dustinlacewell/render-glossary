// Three thin poles on a wide polished floor, in front of a striped wall.
// Long rays cross a lot of empty floor here, and thin poles are easy to step over.
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = p;
  q.x -= 3.0 * clamp(round(q.x / 3.0), -1.0, 1.0);
  d = nearer(d, vec2(sdCylinder(q - vec3(0.0, 1.3, -1.5), 0.06, 1.3), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.0, -6.0), vec3(7.0, 2.0, 0.1)), 2.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return Surface(mix(vec3(0.16), vec3(0.26), checker(p.xz)), 0.05, 0.5, vec3(0.0));
  if (id == 1) {
    return matte(vec3(0.9, 0.75, 0.2));
  }
  return matte(mix(vec3(0.85, 0.8, 0.7), vec3(0.7, 0.25, 0.15), step(0.5, fract(p.x * 0.5))));
}

#include "shading"
