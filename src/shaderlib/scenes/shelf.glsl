// A wall with a deep shelf high up and a crate against its foot, under an overcast sky.
// A camera aimed at the lower wall leaves the shelf out of the frame. The shelf still blocks sky light.
#include "overcast"
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.5, -1.2), vec3(5.0, 2.5, 0.2)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.25, -0.25), vec3(2.6, 0.12, 0.85)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.1, 0.4, -0.55), vec3(0.5, 0.4, 0.4)) - 0.01, 3.0));
  d = nearer(d, vec2(length(p - vec3(0.6, 0.35, -0.4)) - 0.35, 4.0));
  // A screen that stands between the camera and the wall on the right, and hides what is behind it.
  d = nearer(d, vec2(sdBox(p - vec3(1.9, 0.55, 0.35), vec3(0.5, 0.55, 0.04)), 5.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.9, 0.3, -0.5), vec3(0.3)) - 0.01, 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.6, 0.58, 0.55));
  if (id == 1) return matte(vec3(0.76, 0.74, 0.7));
  if (id == 2) return matte(vec3(0.5, 0.38, 0.28));
  if (id == 3) return matte(vec3(0.72, 0.6, 0.4));
  if (id == 4) return matte(vec3(0.75, 0.35, 0.25));
  return matte(vec3(0.4, 0.5, 0.6));
}

#include "shading"
