// Two rooms with a wall between them and one door in that wall. A skylight puts sun into the left room
// only. The right room gets what comes through the door and through one small window.
// The wall nearest the camera is left out for the camera's own rays. "moved" shifts the ball.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.2, 0.9, 0.25))
#endif
// The sun is set bright, as a camera exposed for the inside of a room would see it.
#ifndef SUN_COL
#define SUN_COL vec3(9.5, 8.9, 7.9)
#endif
// Sun that comes in through an opening passes close to its edges all the way. A narrow soft edge
// keeps that from dimming the whole patch of sun.
#define SUN_SHARPNESS 40.0
#define GROUND_Y 0.0
#include "clearday"
#include "surface"
#include "sdf"
#include "sky"

#define GALLERY_BALL 5
bool cutaway = false;
vec3 moved = vec3(0.0);

float galleryWalls(vec3 p) {
  float back = sdBox(p - vec3(0.0, 1.5, -2.15), vec3(4.3, 1.5, 0.15));
  float skylight = sdBox(p - vec3(-2.0, 2.95, 0.0), vec3(1.4, 0.4, 1.4));
  float roof = max(sdBox(p - vec3(0.0, 2.95, 0.0), vec3(4.3, 0.15, 2.3)), -skylight);
  float door = sdBox(p - vec3(0.0, 1.2, 1.2), vec3(0.3, 1.2, 0.6));
  float divider = max(sdBox(p - vec3(0.0, 1.4, 0.0), vec3(0.1, 1.4, 2.0)), -door);
  float d = min(back, min(roof, divider));
  if (!cutaway) d = min(d, sdBox(p - vec3(0.0, 1.5, 2.15), vec3(4.3, 1.5, 0.15)));
  return d;
}

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(galleryWalls(p), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-4.15, 1.5, 0.0), vec3(0.15, 1.5, 2.3)), 2.0));
  // The right room has one small window, so that it is dim and not black.
  float window = sdBox(p - vec3(4.15, 1.7, -0.2), vec3(0.4, 0.5, 0.8));
  d = nearer(d, vec2(max(sdBox(p - vec3(4.15, 1.5, 0.0), vec3(0.15, 1.5, 2.3)), -window), 3.0));
  d = nearer(d, vec2(sdBox(p - vec3(2.0, 0.4, -1.0), vec3(0.3, 0.4, 0.3)), 4.0));
  d = nearer(d, vec2(length(p - vec3(-2.2, 0.35, 1.2) - moved) - 0.35, 5.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  // The ground outside is dark, so that it does not outshine the room.
  if (id == 0) return matte(abs(p.x) > 4.3 || abs(p.z) > 2.3 ? vec3(0.1) : vec3(0.72, 0.7, 0.66));
  if (id == 2) return matte(vec3(0.85, 0.45, 0.12));
  if (id == 3) return matte(vec3(0.3, 0.45, 0.75));
  // The top of the roof is dark, so that it does not outshine the rooms.
  return matte(p.y > 3.05 ? vec3(0.2) : vec3(0.8, 0.79, 0.76));
}

#include "shading"
