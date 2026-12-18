// A closed box of a room, lit by one bright panel in the ceiling. One wall is amber and one is teal.
// Two plain blocks stand in it. There is no sun and no sky: every bit of light starts at the panel.
// The wall nearest the camera is left out for the camera's own rays.
#ifndef SUN_COL
#define SUN_COL vec3(0.0)
#endif
#ifndef SKY_ZENITH
#define SKY_ZENITH vec3(0.02, 0.022, 0.03)
#endif
#ifndef SKY_HORIZON
#define SKY_HORIZON vec3(0.03, 0.03, 0.035)
#endif
#ifndef SKY_GROUND
#define SKY_GROUND vec3(0.012)
#endif
#ifndef PANEL
#define PANEL vec3(9.0, 8.2, 6.8)
#endif
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

#define BOXROOM_PANEL 4
bool cutaway = false;

float boxroomShell(vec3 p) {
  float back = sdBox(p - vec3(0.0, 1.6, -2.15), vec3(2.3, 1.6, 0.15));
  float roof = sdBox(p - vec3(0.0, 3.15, 0.0), vec3(2.3, 0.15, 2.3));
  float d = min(back, roof);
  if (!cutaway) d = min(d, sdBox(p - vec3(0.0, 1.6, 2.15), vec3(2.3, 1.6, 0.15)));
  return d;
}

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(boxroomShell(p), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-2.15, 1.6, 0.0), vec3(0.15, 1.6, 2.3)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(2.15, 1.6, 0.0), vec3(0.15, 1.6, 2.3)), 3.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 2.98, 0.0), vec3(0.9, 0.03, 0.9)), 4.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.8, 0.9, -0.7), vec3(0.45, 0.9, 0.45)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.8, 0.4, 0.5), vec3(0.45, 0.4, 0.45)), 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 2) return matte(vec3(0.8, 0.5, 0.12));
  if (id == 3) return matte(vec3(0.12, 0.5, 0.55));
  if (id == 4) return glowing(PANEL);
  return matte(vec3(0.76, 0.75, 0.73));
}

#include "shading"
