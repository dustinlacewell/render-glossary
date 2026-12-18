// A glass ball on a pale floor under one glowing ball. A demo may set LENS_GLOW first.
#ifndef LENS_GLOW
#define LENS_GLOW vec3(75.0, 68.0, 58.0)
#endif
#include "analytic"

const int LENS_FLOOR = 0;
const int LENS_GLASS = 1;
const int LENS_LAMP = 2;

vec4 lensBall() { return vec4(0.0, 0.85, 0.0, 0.85); }
vec4 lensLamp() { return vec4(2.6, 4.4, 1.4, 0.45); }

Hit intersect(vec3 ro, vec3 rd) {
  Hit h = hitFloor(ro, rd, 0.0, LENS_FLOOR);
  h = nearer(h, hitBall(ro, rd, lensBall().xyz, lensBall().w, LENS_GLASS));
  h = nearer(h, hitBall(ro, rd, lensLamp().xyz, lensLamp().w, LENS_LAMP));
  return h;
}

Matter matterOf(int id, vec3 p) {
  if (id == LENS_GLASS) return Matter(GLASS, vec3(0.94, 0.98, 0.97), 0.0);
  if (id == LENS_LAMP) return Matter(LAMP, LENS_GLOW, 0.0);
  return Matter(MATTE, vec3(0.72, 0.7, 0.66), 0.0);
}

vec3 missLight(vec3 rd) { return vec3(0.03, 0.035, 0.05); }

// The path tracer defines this after the scene.
vec3 ballDirect(vec3 p, vec3 n, vec4 ball, vec2 xi);

// The lamp on a matte point. The glass ball counts as solid here, so it casts a plain shadow.
vec3 directLight(vec3 p, vec3 n, vec2 xi) { return ballDirect(p, n, lensLamp(), xi); }
