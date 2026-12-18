// Dusk. Five glowing lanterns stand on rough dark ground.
// They stand on the ground and face the camera, so the screen holds everything their reflections need.
// Define FLOOR_ROUGH to set the ground roughness.
#define SUN_DIR normalize(vec3(0.4, 0.3, 0.85))
#define SUN_COL vec3(0.35, 0.25, 0.22)
#define SKY_ZENITH vec3(0.03, 0.045, 0.14)
#define SKY_HORIZON vec3(0.34, 0.17, 0.15)
#define SKY_GROUND vec3(0.02)
#define GROUND_Y 0.0
#ifndef FLOOR_ROUGH
#define FLOOR_ROUGH 0.2
#endif
#include "surface"
#include "sdf"
#include "sky"

// A box lantern that stands on the ground at (x, z).
float lantern(vec3 p, vec3 at, vec2 halfSize) {
  return sdBox(p - vec3(at.x, halfSize.y, at.z), vec3(halfSize.x, halfSize.y, halfSize.x)) - 0.02;
}

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(lantern(p, vec3(-2.4, 0.0, -0.6), vec2(0.3, 0.55)), 1.0));
  d = nearer(d, vec2(lantern(p, vec3(-1.1, 0.0, -2.2), vec2(0.35, 0.9)), 2.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.1, 0.4, -0.9), 0.32, 0.4), 3.0));
  d = nearer(d, vec2(lantern(p, vec3(1.3, 0.0, -2.6), vec2(0.3, 1.1)), 4.0));
  d = nearer(d, vec2(lantern(p, vec3(2.4, 0.0, -1.0), vec2(0.35, 0.5)), 5.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return Surface(vec3(0.12), FLOOR_ROUGH, 0.6, vec3(0.0));
  if (id == 1) return glowing(1.5 * vec3(1.0, 0.25, 0.05));
  if (id == 2) return glowing(1.5 * vec3(0.1, 0.9, 0.4));
  if (id == 3) return glowing(1.5 * vec3(1.0, 0.75, 0.1));
  if (id == 4) return glowing(1.5 * vec3(0.2, 0.4, 1.0));
  return glowing(1.5 * vec3(1.0, 0.1, 0.6));
}

#include "shading"
