// A flight of stairs in a corner, with a post beside it, under an overcast sky.
// Each step makes one long inside corner, the classic place for ambient occlusion.
#include "overcast"
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

const float STEP_RISE = 0.22;
const float STEP_RUN = 0.42;

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  // Six steps that climb toward -z. Each is a block from the ground up to its tread.
  for (int i = 0; i < 6; i++) {
    float top = STEP_RISE * float(i + 1);
    vec3 c = vec3(0.3, top * 0.5, 0.8 - STEP_RUN * float(i));
    d = nearer(d, vec2(sdBox(p - c, vec3(1.3, top * 0.5, STEP_RUN * 0.5)), 1.0));
  }
  d = nearer(d, vec2(sdBox(p - vec3(0.3, 1.5, -2.0), vec3(3.5, 1.5, 0.3)), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.2, 1.5, 0.0), vec3(0.2, 1.5, 3.0)), 2.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(2.3, 0.55, -0.9), 0.14, 0.55), 3.0));
  d = nearer(d, vec2(length(p - vec3(2.3, 1.2, -0.9)) - 0.2, 3.0));
  d = nearer(d, vec2(length(p - vec3(0.6, STEP_RISE * 2.0 + 0.22, 0.4)) - 0.22, 4.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.6, 0.58, 0.55));
  if (id == 1) return matte(vec3(0.76, 0.73, 0.68));
  if (id == 2) return matte(vec3(0.7, 0.69, 0.66));
  if (id == 3) return matte(vec3(0.45, 0.33, 0.25));
  return matte(vec3(0.75, 0.35, 0.25));
}

#include "shading"
