// A long brushed-metal floor at dusk with three copper bollards.
// Seen from low down, the far floor packs many grooves into each pixel.
#define SKY_ZENITH vec3(0.02, 0.03, 0.06)
#define SKY_HORIZON vec3(0.12, 0.1, 0.12)
#define SKY_GROUND vec3(0.02)
#define GROUND_Y 0.0
#define FAR 120.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdCylinder(p - vec3(-1.6, 0.5, -2.0), 0.25, 0.5), 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(1.4, 0.5, -5.0), 0.25, 0.5), 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(-0.8, 0.5, -9.0), 0.25, 0.5), 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return Surface(vec3(0.6, 0.62, 0.65), 0.12, 1.0, vec3(0.0));
  return Surface(vec3(0.95, 0.6, 0.4), 0.12, 1.0, vec3(0.0));
}

#include "shading"
