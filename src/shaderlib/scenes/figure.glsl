// A walking figure built from capsules, on open ground under an overcast sky.
// Engines swap a character for capsules like these to shade the ground under it cheaply.
#include "overcast"
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

const int CAPSULES = 11;
// Each capsule: its two ends, and its radius in the w of the first end.
const vec4 CAPSULE_A[CAPSULES] = vec4[](
  vec4(0.0, 1.0, 0.0, 0.2), vec4(0.0, 1.82, 0.02, 0.17),
  vec4(-0.13, 0.95, 0.0, 0.1), vec4(-0.16, 0.52, 0.22, 0.085),
  vec4(0.13, 0.95, 0.0, 0.1), vec4(0.15, 0.5, -0.12, 0.085),
  vec4(-0.3, 1.5, 0.0, 0.075), vec4(-0.36, 1.16, -0.14, 0.065),
  vec4(0.3, 1.5, 0.0, 0.075), vec4(0.36, 1.18, 0.16, 0.065),
  vec4(-0.17, 0.07, 0.2, 0.07));
const vec3 CAPSULE_B[CAPSULES] = vec3[](
  vec3(0.0, 1.52, 0.0), vec3(0.0, 1.84, 0.02),
  vec3(-0.16, 0.52, 0.22), vec3(-0.17, 0.09, 0.16),
  vec3(0.15, 0.5, -0.12), vec3(0.16, 0.12, -0.42),
  vec3(-0.36, 1.16, -0.14), vec3(-0.34, 0.9, 0.08),
  vec3(0.36, 1.18, 0.16), vec3(0.34, 0.95, 0.38),
  vec3(-0.17, 0.07, 0.36));

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  for (int i = 0; i < CAPSULES; i++) {
    d = nearer(d, vec2(sdCapsule(p, CAPSULE_A[i].xyz, CAPSULE_B[i], CAPSULE_A[i].w), 1.0));
  }
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.62, 0.6, 0.56));
  return matte(vec3(0.72, 0.5, 0.36));
}

#include "shading"
