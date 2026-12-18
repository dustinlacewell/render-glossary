// Night. Five glowing bars stand on dark polished paving.
// Their long reflections show how roughness blurs with distance.
// Define FLOOR_ROUGH to set the ground roughness.
#define SUN_DIR normalize(vec3(0.3, 0.8, 0.5))
#define SUN_COL vec3(0.1, 0.12, 0.18)
#define SKY_ZENITH vec3(0.008, 0.01, 0.03)
#define SKY_HORIZON vec3(0.1, 0.07, 0.16)
#define SKY_GROUND vec3(0.01)
#define GROUND_Y 0.0
#define FAR 80.0
#ifndef FLOOR_ROUGH
#define FLOOR_ROUGH 0.25
#endif
#include "surface"
#include "sdf"
#include "sky"

float bar(vec3 p, vec2 at) { return sdBox(p - vec3(at.x, 1.15, at.y), vec3(0.07, 1.15, 0.07)); }

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(bar(p, vec2(-2.6, -1.0)), 1.0));
  d = nearer(d, vec2(bar(p, vec2(-1.3, -2.8)), 2.0));
  d = nearer(d, vec2(bar(p, vec2(0.0, -0.4)), 3.0));
  d = nearer(d, vec2(bar(p, vec2(1.3, -3.2)), 4.0));
  d = nearer(d, vec2(bar(p, vec2(2.6, -1.6)), 5.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) {
    // Paving slabs with darker seams, so the ground reads as a surface.
    vec2 slab = abs(fract(p.xz * 0.5) - 0.5);
    float seam = step(0.48, max(slab.x, slab.y));
    return Surface(mix(vec3(0.25), vec3(0.08), seam), FLOOR_ROUGH, 0.7, vec3(0.0));
  }
  if (id == 1) return glowing(1.6 * vec3(1.0, 0.1, 0.6));
  if (id == 2) return glowing(1.6 * vec3(0.1, 0.8, 1.0));
  if (id == 3) return glowing(1.6 * vec3(1.0, 0.45, 0.05));
  if (id == 4) return glowing(1.6 * vec3(0.2, 1.0, 0.3));
  return glowing(1.6 * vec3(0.5, 0.3, 1.0));
}

#include "shading"
