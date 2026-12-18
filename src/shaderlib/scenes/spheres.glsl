// A dark studio with one key light and five plastic balls in a row.
// Define SPHERE_ROUGH to set their roughness.
#define SUN_DIR normalize(vec3(0.5, 0.7, 0.6))
#define SUN_COL vec3(4.0)
#define SKY_ZENITH vec3(0.05, 0.055, 0.07)
#define SKY_HORIZON vec3(0.09, 0.09, 0.1)
#define SKY_GROUND vec3(0.04)
#define GROUND_Y 0.0
#ifndef SPHERE_ROUGH
#define SPHERE_ROUGH 0.3
#endif
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  float index = clamp(round(p.x / 1.4), -2.0, 2.0);
  vec3 q = p - vec3(1.4 * index, 0.62, 0.0);
  return nearer(d, vec2(length(q) - 0.6, index + 3.0));
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.06));
  vec3 albedo = vec3(0.8, 0.12, 0.1);
  if (id == 2) albedo = vec3(0.85, 0.45, 0.08);
  if (id == 3) albedo = vec3(0.1, 0.55, 0.5);
  if (id == 4) albedo = vec3(0.1, 0.25, 0.8);
  if (id == 5) albedo = vec3(0.5, 0.2, 0.75);
  return Surface(albedo, SPHERE_ROUGH, 0.0, vec3(0.0));
}

#include "shading"
