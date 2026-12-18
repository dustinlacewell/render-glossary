// A chrome ball in daylight with six coloured props in a ring around it.
// Some props are always behind the camera, so only a real ray can reflect them.
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(length(p - vec3(0.0, 1.1, 0.0)) - 1.1, 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(3.3, 0.5, 0.0), vec3(0.5)) - 0.02, 2.0));
  d = nearer(d, vec2(length(p - vec3(1.65, 0.55, -2.86)) - 0.55, 3.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(-1.65, 0.7, -2.86), 0.4, 0.7), 4.0));
  d = nearer(d, vec2(sdBox(p - vec3(-3.3, 0.5, 0.0), vec3(0.5)) - 0.02, 5.0));
  d = nearer(d, vec2(length(p - vec3(-1.65, 0.55, 2.86)) - 0.55, 6.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.65, 0.9, 2.86), vec3(0.4, 0.9, 0.4)) - 0.02, 7.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return Surface(mix(vec3(0.3), vec3(0.6), checker(p.xz)), 0.5, 0.0, vec3(0.0));
  if (id == 1) return Surface(vec3(0.95), 0.03, 1.0, vec3(0.0));
  vec3 albedo = vec3(0.8, 0.12, 0.1);
  if (id == 3) albedo = vec3(0.15, 0.6, 0.2);
  if (id == 4) albedo = vec3(0.12, 0.3, 0.85);
  if (id == 5) albedo = vec3(0.9, 0.7, 0.1);
  if (id == 6) albedo = vec3(0.8, 0.15, 0.6);
  if (id == 7) albedo = vec3(0.1, 0.7, 0.75);
  return Surface(albedo, 0.5, 0.0, vec3(0.0));
}

#include "shading"
