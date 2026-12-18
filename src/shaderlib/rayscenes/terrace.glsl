// An open terrace under a clear sky: a chequered floor, a mirror ball, a glass ball, a red ball and a
// blue block. The sun is the only lamp the scene knows of. A demo that defines OWN_MISS supplies missLight.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.5, 0.7, 0.45))
#endif
#include "clearday"
#include "sky"
#include "analytic"

const int TERRACE_FLOOR = 0;
const int TERRACE_MIRROR = 1;
const int TERRACE_GLASS = 2;
const int TERRACE_RED = 3;
const int TERRACE_BLOCK = 4;

Hit intersect(vec3 ro, vec3 rd) {
  Hit h = hitFloor(ro, rd, 0.0, TERRACE_FLOOR);
  h = nearer(h, hitBall(ro, rd, vec3(-1.5, 0.8, -0.4), 0.8, TERRACE_MIRROR));
  h = nearer(h, hitBall(ro, rd, vec3(0.5, 0.6, 0.8), 0.6, TERRACE_GLASS));
  h = nearer(h, hitBall(ro, rd, vec3(1.9, 0.45, -0.9), 0.45, TERRACE_RED));
  h = nearer(h, hitBox(ro, rd, vec3(0.3, 0.5, -1.9), vec3(0.5), TERRACE_BLOCK));
  return h;
}

Matter matterOf(int id, vec3 p) {
  if (id == TERRACE_MIRROR) return Matter(MIRROR, vec3(0.92), 0.0);
  if (id == TERRACE_GLASS) return Matter(GLASS, vec3(0.86, 0.96, 0.9), 0.0);
  if (id == TERRACE_RED) return Matter(MATTE, vec3(0.8, 0.18, 0.12), 0.0);
  if (id == TERRACE_BLOCK) return Matter(MATTE, vec3(0.2, 0.4, 0.75), 0.0);
  return Matter(MATTE, mix(vec3(0.75), vec3(0.32), chequer(p, 1.0)), 0.0);
}

#ifndef OWN_MISS
vec3 missLight(vec3 rd) { return skyDome(rd); }
#endif

// The sun on a matte point: one ray toward it. Glass counts as solid here, so it casts a plain shadow.
vec3 directLight(vec3 p, vec3 n, vec2 xi) {
  float slant = dot(n, SUN_DIR);
  if (slant <= 0.0 || intersect(p + n * 1e-3, SUN_DIR).t > 0.0) return vec3(0.0);
  return SUN_COL * slant / PI;
}
