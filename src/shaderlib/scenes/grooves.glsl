// A machined steel block with deep slots and a row of bolt heads, under a bright sky.
// Smooth metal picks up the sky as a reflection, and the slots are where that reflection should be blocked.
// Define METAL_ROUGH to set the roughness.
#define SUN_DIR normalize(vec3(0.5, 0.75, 0.45))
#define SUN_COL vec3(1.0, 0.95, 0.88)
#define SKY_ZENITH vec3(0.4, 0.55, 0.95)
#define SKY_HORIZON vec3(0.85, 0.85, 0.85)
#define SKY_GROUND vec3(0.25, 0.24, 0.22)
#define GROUND_Y 0.0
#ifndef METAL_ROUGH
#define METAL_ROUGH 0.3
#endif
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  float block = sdBox(p - vec3(0.0, 0.5, 0.0), vec3(1.7, 0.5, 0.9)) - 0.02;
  // Slots cut across the top, 0.26 wide and 0.3 deep.
  float across = abs(mod(p.x + 0.28, 0.56) - 0.28) - 0.13;
  float slot = max(max(across, 0.7 - p.y), abs(p.z) - 0.7);
  d = nearer(d, vec2(max(block, -slot), 1.0));
  vec3 q = p - vec3(0.0, 0.5, 0.92);
  q.x -= 0.6 * clamp(round(q.x / 0.6), -2.0, 2.0);
  d = nearer(d, vec2(length(q) - 0.11, 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.3, 0.29, 0.27));
  return Surface(vec3(0.78, 0.8, 0.84), METAL_ROUGH, 1.0, vec3(0.0));
}

#include "shading"
