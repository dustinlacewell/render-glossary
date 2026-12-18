// A walled courtyard with striped walls and a polished floor.
// The stripes and the dark band make it easy to see when a reflection sits in the wrong place.
#define SUN_DIR normalize(vec3(0.3, 0.9, 0.35))
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

// The inside of the walls. Parallax correction uses this box.
const vec3 ROOM_MIN = vec3(-3.5, 0.0, -3.0);
const vec3 ROOM_MAX = vec3(3.5, 3.0, 3.5);

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.5, -3.1), vec3(3.7, 1.5, 0.1)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-3.6, 1.5, 0.25), vec3(0.1, 1.5, 3.45)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(3.6, 1.5, 0.25), vec3(0.1, 1.5, 3.45)), 3.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.5, 3.6), vec3(3.7, 1.5, 0.1)), 4.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.6, 0.45, -1.8), vec3(0.45)) - 0.02, 5.0));
  d = nearer(d, vec2(length(p - vec3(1.5, 0.5, -1.2)) - 0.5, 6.0));
  return d;
}

vec3 wallPaint(vec3 p, float along, vec3 accent) {
  if (p.y > 1.9 && p.y < 2.15) return vec3(0.08);
  return mix(vec3(0.85, 0.8, 0.7), accent, step(0.5, fract(along * 0.7)));
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return Surface(mix(vec3(0.16), vec3(0.26), checker(p.xz)), 0.04, 0.5, vec3(0.0));
  if (id == 1) return matte(wallPaint(p, p.x, vec3(0.1, 0.5, 0.5)));
  if (id == 2) return matte(wallPaint(p, p.z, vec3(0.7, 0.15, 0.1)));
  if (id == 3) return matte(wallPaint(p, p.z, vec3(0.15, 0.55, 0.2)));
  if (id == 4) return matte(wallPaint(p, p.x, vec3(0.15, 0.3, 0.75)));
  if (id == 5) return matte(vec3(0.9, 0.5, 0.1));
  return Surface(vec3(0.9), 0.4, 0.0, vec3(0.0));
}

#include "shading"
