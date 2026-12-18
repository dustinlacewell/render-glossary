// Three pieces of glass on a chequered floor in front of a striped wall: an amber ball, a green block
// and a clear ball. The stripes show how each piece bends what is behind it.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.35, 0.75, 0.55))
#endif
#include "clearday"
#include "sky"
#include "analytic"

const int GLASS_FLOOR = 0;
const int GLASS_WALL = 1;
const int GLASS_CLEAR = 2;
const int GLASS_GREEN = 3;
const int GLASS_AMBER = 4;

Hit intersect(vec3 ro, vec3 rd) {
  Hit h = hitFloor(ro, rd, 0.0, GLASS_FLOOR);
  h = nearer(h, hitBox(ro, rd, vec3(0.0, 1.6, -2.6), vec3(5.0, 1.6, 0.1), GLASS_WALL));
  h = nearer(h, hitBall(ro, rd, vec3(1.8, 0.75, 0.1), 0.75, GLASS_CLEAR));
  h = nearer(h, hitBox(ro, rd, vec3(0.2, 0.7, -0.3), vec3(0.6, 0.7, 0.35), GLASS_GREEN));
  h = nearer(h, hitBall(ro, rd, vec3(-1.8, 0.6, 0.3), 0.6, GLASS_AMBER));
  return h;
}

Matter matterOf(int id, vec3 p) {
  if (id == GLASS_CLEAR) return Matter(GLASS, vec3(0.93, 0.97, 0.96), 0.0);
  if (id == GLASS_GREEN) return Matter(GLASS, vec3(0.25, 0.75, 0.35), 0.0);
  if (id == GLASS_AMBER) return Matter(GLASS, vec3(0.9, 0.5, 0.12), 0.0);
  if (id == GLASS_WALL) return Matter(MATTE, mod(floor(p.x / 0.3), 2.0) < 0.5 ? vec3(0.85, 0.82, 0.75) : vec3(0.75, 0.2, 0.15), 0.0);
  return Matter(MATTE, mix(vec3(0.72), vec3(0.4), chequer(p, 0.8)), 0.0);
}

vec3 missLight(vec3 rd) { return skyDome(rd); }

// The sun on a matte point. A ray that passes through glass is tinted and goes on, so glass casts
// a pale coloured shadow. The ray is not bent here.
vec3 directLight(vec3 p, vec3 n, vec2 xi) {
  float slant = dot(n, SUN_DIR);
  if (slant <= 0.0) return vec3(0.0);
  vec3 through = vec3(1.0);
  vec3 ro = p + n * 1e-3;
  for (int i = 0; i < 6; i++) {
    Hit h = intersect(ro, SUN_DIR);
    if (h.t < 0.0) return SUN_COL * slant / PI * through;
    Matter m = matterOf(h.id, ro + SUN_DIR * h.t);
    if (m.kind != GLASS) return vec3(0.0);
    through *= mix(vec3(1.0), m.colour, 0.45);
    ro += SUN_DIR * (h.t + 1e-3);
  }
  return vec3(0.0);
}
