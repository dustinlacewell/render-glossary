// A row of columns in front of a wall, with a beam across the top, under an overcast sky.
// Round columns on square bases give horizons at every angle.
#include "overcast"
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.6, -1.5), vec3(5.0, 1.6, 0.2)), 1.0));
  vec3 q = p;
  q.x -= 1.5 * clamp(round(q.x / 1.5), -2.0, 2.0);
  d = nearer(d, vec2(sdCylinder(q - vec3(0.0, 1.3, -0.4), 0.26, 1.1), 2.0));
  d = nearer(d, vec2(sdBox(q - vec3(0.0, 0.1, -0.4), vec3(0.38, 0.1, 0.38)), 3.0));
  d = nearer(d, vec2(sdBox(q - vec3(0.0, 2.48, -0.4), vec3(0.36, 0.08, 0.36)), 3.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.78, -0.75), vec3(4.2, 0.22, 0.75)), 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.58, 0.56, 0.53));
  if (id == 1) return matte(vec3(0.74, 0.7, 0.62));
  if (id == 2) return matte(vec3(0.8, 0.78, 0.74));
  return matte(vec3(0.68, 0.66, 0.62));
}

#include "shading"
