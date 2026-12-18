// A room at night with no window. A large screen on the far wall and a tall lamp are the only lights.
// The wall nearest the camera is left out for the camera's own rays. GLOW scales both lights.
#ifndef SUN_COL
#define SUN_COL vec3(0.0)
#endif
#ifndef SKY_ZENITH
#define SKY_ZENITH vec3(0.004, 0.005, 0.01)
#endif
#ifndef SKY_HORIZON
#define SKY_HORIZON vec3(0.008, 0.008, 0.012)
#endif
#ifndef SKY_GROUND
#define SKY_GROUND vec3(0.004)
#endif
#ifndef GLOW
#define GLOW 1.0
#endif
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

bool cutaway = false;

float nightroomWalls(vec3 p) {
  float back = sdBox(p - vec3(0.0, 1.5, -2.65), vec3(3.3, 1.5, 0.15));
  float left = sdBox(p - vec3(-3.15, 1.5, 0.0), vec3(0.15, 1.5, 2.8));
  float right = sdBox(p - vec3(3.15, 1.5, 0.0), vec3(0.15, 1.5, 2.8));
  float roof = sdBox(p - vec3(0.0, 2.95, 0.0), vec3(3.3, 0.15, 2.8));
  float d = min(min(back, roof), min(left, right));
  if (!cutaway) d = min(d, sdBox(p - vec3(0.0, 1.5, 2.65), vec3(3.3, 1.5, 0.15)));
  return d;
}

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(nightroomWalls(p), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.7, 1.45, -2.46), vec3(1.5, 0.8, 0.05)), 3.0));
  d = nearer(d, vec2(sdBox(p - vec3(2.3, 1.1, 0.9), vec3(0.14, 1.1, 0.14)), 4.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.7, 0.28, 0.5), vec3(1.2, 0.28, 0.5)), 5.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.7, 0.55, 1.1), vec3(1.2, 0.55, 0.14)), 5.0));
  d = nearer(d, vec2(length(p - vec3(1.3, 0.35, -0.6)) - 0.35, 5.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.6, 0.58, 0.55));
  if (id == 3) return glowing(GLOW * vec3(0.36, 2.2, 2.8));
  if (id == 4) return glowing(GLOW * vec3(5.4, 1.8, 0.36));
  if (id == 5) return matte(vec3(0.8, 0.79, 0.76));
  return matte(vec3(0.8, 0.79, 0.77));
}

#include "shading"
