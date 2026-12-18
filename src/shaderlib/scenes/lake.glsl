// A still lake at a low sun. Two rows of stone pillars run toward the horizon.
// Built for looking across water: the view angle changes a lot from near to far.
#define SUN_DIR normalize(vec3(-0.35, 0.22, -0.9))
#define SUN_COL vec3(3.4, 2.8, 2.1)
#define SKY_ZENITH vec3(0.18, 0.36, 0.78)
#define SKY_HORIZON vec3(0.95, 0.8, 0.62)
#define SKY_GROUND vec3(0.3, 0.3, 0.32)
#define GROUND_Y 0.0
#define FAR 200.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  vec3 q = p;
  q.x = abs(q.x) - 1.7;
  q.z -= 3.0 * clamp(round(q.z / 3.0), -4.0, 0.0);
  d = nearer(d, vec2(sdBox(q - vec3(0.0, 1.3, 0.0), vec3(0.28, 1.3, 0.28)) - 0.02, 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) {
    // The lake bed: pebbles seen through clear water.
    vec3 pebbles = mix(vec3(0.3, 0.24, 0.14), vec3(0.1, 0.18, 0.16), hash12(floor(p.xz * 9.0)));
    return Surface(pebbles, 0.03, 0.0, vec3(0.0));
  }
  return matte(vec3(0.62, 0.58, 0.5));
}

#include "shading"
