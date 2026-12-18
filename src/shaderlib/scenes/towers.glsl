// Four tall towers on a polished floor, and an orange ball that hangs high above them.
// A camera that looks down at the floor cuts the tower tops and the ball out of the frame.
// Define FLOOR_ROUGH to set the floor roughness.
#define GROUND_Y 0.0
#ifndef FLOOR_ROUGH
#define FLOOR_ROUGH 0.05
#endif
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  float index = clamp(round((p.x - 0.8) / 1.6), -2.0, 1.0);
  vec3 q = p - vec3(0.8 + 1.6 * index, 3.2, -1.6);
  d = nearer(d, vec2(sdBox(q, vec3(0.55, 3.2, 0.55)), index + 3.0));
  d = nearer(d, vec2(length(p - vec3(-0.1, 0.45, 0.9)) - 0.45, 5.0));
  d = nearer(d, vec2(length(p - vec3(0.8, 4.3, 1.2)) - 0.55, 6.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return Surface(mix(vec3(0.16), vec3(0.26), checker(p.xz)), FLOOR_ROUGH, 0.5, vec3(0.0));
  if (id == 1) return matte(vec3(0.75, 0.2, 0.15));
  if (id == 2) return matte(vec3(0.85, 0.65, 0.15));
  if (id == 3) return matte(vec3(0.2, 0.6, 0.3));
  if (id == 4) return matte(vec3(0.15, 0.35, 0.8));
  if (id == 5) return Surface(vec3(0.85, 0.85, 0.9), 0.4, 0.0, vec3(0.0));
  return Surface(vec3(0.95, 0.4, 0.05), 0.5, 0.0, vec3(0.0));
}

#include "shading"
