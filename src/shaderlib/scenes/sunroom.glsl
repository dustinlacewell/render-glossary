// A closed room with one tall window. The sun comes in through it and lands on a red rug.
// The wall nearest the camera is left out for the camera's own rays, so that the reader can look in.
// Light still meets that wall. "moved" shifts the ball.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(-0.75, 0.55, -0.2))
#endif
// The sun is set bright, as a camera exposed for the inside of a room would see it.
#ifndef SUN_COL
#define SUN_COL vec3(7.5, 7.0, 6.2)
#endif
// Sun that comes in through an opening passes close to its edges all the way. A narrow soft edge
// keeps that from dimming the whole patch of sun.
#define SUN_SHARPNESS 40.0
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

#define SUNROOM_BALL 5
bool cutaway = false;
vec3 moved = vec3(0.0);

float sunroomWalls(vec3 p) {
  float back = sdBox(p - vec3(0.0, 1.65, -2.65), vec3(3.3, 1.65, 0.15));
  float right = sdBox(p - vec3(3.15, 1.65, 0.0), vec3(0.15, 1.65, 2.8));
  float roof = sdBox(p - vec3(0.0, 3.15, 0.0), vec3(3.3, 0.15, 2.8));
  float window = sdBox(p - vec3(-3.15, 1.65, -0.4), vec3(0.4, 1.05, 1.7));
  float left = max(sdBox(p - vec3(-3.15, 1.65, 0.0), vec3(0.15, 1.65, 2.8)), -window);
  float d = min(min(back, right), min(roof, left));
  if (!cutaway) d = min(d, sdBox(p - vec3(0.0, 1.65, 2.65), vec3(3.3, 1.65, 0.15)));
  return d;
}

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sunroomWalls(p), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.7, 0.01, 0.1), vec3(1.7, 0.012, 1.5)), 4.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.6, 0.6, -1.3), vec3(0.4, 0.6, 0.4)), 3.0));
  d = nearer(d, vec2(length(p - vec3(-0.6, 0.42, 0.6) - moved) - 0.42, 5.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  // The ground outside is dark, so that it does not outshine the room.
  if (id == 0) return matte(abs(p.x) > 3.3 || abs(p.z) > 2.8 ? vec3(0.15) : vec3(0.7, 0.68, 0.64));
  if (id == 4) return matte(vec3(0.85, 0.27, 0.12));
  return matte(vec3(0.78, 0.77, 0.74));
}

#include "shading"
