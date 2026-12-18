// A room with one open door in the far wall. The sun comes through the door and lays a strip of light
// across the floor. The wall nearest the camera is left out for the camera's own rays.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(-0.22, 0.5, -0.85))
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

bool cutaway = false;

float doorwayWalls(vec3 p) {
  float door = sdBox(p - vec3(-0.4, 1.15, -2.15), vec3(0.9, 1.15, 0.4));
  float back = max(sdBox(p - vec3(0.0, 1.5, -2.15), vec3(2.8, 1.5, 0.15)), -door);
  float right = sdBox(p - vec3(2.65, 1.5, 0.0), vec3(0.15, 1.5, 2.3));
  float roof = sdBox(p - vec3(0.0, 2.95, 0.0), vec3(2.8, 0.15, 2.3));
  float d = min(back, min(right, roof));
  if (!cutaway) d = min(d, sdBox(p - vec3(0.0, 1.5, 2.15), vec3(2.8, 1.5, 0.15)));
  return d;
}

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(doorwayWalls(p), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-2.65, 1.5, 0.0), vec3(0.15, 1.5, 2.3)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.6, 0.25, 0.2), vec3(0.45, 0.25, 0.9)), 3.0));
  d = nearer(d, vec2(length(p - vec3(-1.6, 0.35, 0.9)) - 0.35, 4.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  // The ground outside is dark, so that it does not outshine the room.
  if (id == 0) return matte(abs(p.x) > 2.8 || abs(p.z) > 2.3 ? vec3(0.15) : vec3(0.72, 0.68, 0.62));
  if (id == 2) return matte(vec3(0.16, 0.55, 0.5));
  if (id == 3) return matte(vec3(0.62, 0.45, 0.28));
  return matte(vec3(0.78, 0.77, 0.74));
}

#include "shading"
