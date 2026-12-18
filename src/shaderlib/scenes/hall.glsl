// A corridor that turns twice. Daylight comes in at the left end only, so the middle part needs one
// bounce to be lit and the right part needs two or more.
// The roof is left out for the camera's own rays, so that the reader can look in from above.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(-0.7, 0.45, -0.45))
#endif
// The sun is set bright, as a camera exposed for the inside of a room would see it.
#ifndef SUN_COL
#define SUN_COL vec3(10.0, 9.3, 8.3)
#endif
// Sun that comes in through an opening passes close to its edges all the way. A narrow soft edge
// keeps that from dimming the whole patch of sun.
#define SUN_SHARPNESS 40.0
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

bool cutaway = false;

float hallWalls(vec3 p) {
  float back = sdBox(p - vec3(0.0, 1.1, -2.65), vec3(4.3, 1.1, 0.15));
  float front = sdBox(p - vec3(0.0, 1.1, 2.65), vec3(4.3, 1.1, 0.15));
  float rightEnd = sdBox(p - vec3(4.15, 1.1, 0.0), vec3(0.15, 1.1, 2.8));
  float opening = sdBox(p - vec3(-4.15, 1.1, 0.0), vec3(0.4, 1.1, 1.5));
  float leftEnd = max(sdBox(p - vec3(-4.15, 1.1, 0.0), vec3(0.15, 1.1, 2.8)), -opening);
  float first = sdBox(p - vec3(-1.4, 1.1, -1.1), vec3(0.12, 1.1, 1.4));
  float second = sdBox(p - vec3(1.4, 1.1, 1.4), vec3(0.12, 1.1, 1.1));
  float d = min(min(back, front), min(min(rightEnd, leftEnd), min(first, second)));
  if (!cutaway) d = min(d, sdBox(p - vec3(0.0, 2.35, 0.0), vec3(4.3, 0.15, 2.8)));
  return d;
}

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(hallWalls(p), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.2, 0.4, -1.5), vec3(0.4)) - 0.01, 2.0));
  d = nearer(d, vec2(length(p - vec3(2.9, 0.4, 0.9)) - 0.4, 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(abs(p.x) > 4.3 || abs(p.z) > 2.8 ? vec3(0.3, 0.3, 0.3) : vec3(0.8, 0.78, 0.74));
  if (id == 2) return matte(vec3(0.85, 0.45, 0.12));
  return matte(vec3(0.86, 0.85, 0.83));
}

#include "shading"
