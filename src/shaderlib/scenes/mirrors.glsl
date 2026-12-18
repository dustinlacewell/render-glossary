// Two mirror walls that face each other, with three props between them.
// Looking into one mirror shows the other, which shows the first, and so on.
#define SUN_DIR normalize(vec3(0.1, 0.9, 0.4))
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = vec3(abs(p.x) - 2.3, p.y - 1.6, p.z);
  d = nearer(d, vec2(sdBox(q, vec3(0.05, 1.6, 4.5)), 1.0));
  d = nearer(d, vec2(length(p - vec3(0.2, 0.5, -0.3)) - 0.5, 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.9, 0.4, -1.6), vec3(0.4)) - 0.02, 3.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.8, 0.5, 1.2), 0.3, 0.5), 4.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return Surface(mix(vec3(0.25), vec3(0.55), checker(p.xz)), 0.5, 0.0, vec3(0.0));
  if (id == 1) return Surface(vec3(0.9, 0.94, 0.92), 0.02, 1.0, vec3(0.0));
  if (id == 2) return Surface(vec3(0.8, 0.12, 0.1), 0.4, 0.0, vec3(0.0));
  if (id == 3) return Surface(vec3(0.12, 0.3, 0.85), 0.5, 0.0, vec3(0.0));
  return Surface(vec3(0.9, 0.7, 0.1), 0.5, 0.0, vec3(0.0));
}

#include "shading"
