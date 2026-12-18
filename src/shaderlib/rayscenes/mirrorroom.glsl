// The lamp room with a mirror for a back wall and a small, very bright lamp. A path that bounces off
// the floor, then the mirror, and then runs into the lamp is rare and carries a lot of light.
// A demo may set LAMP_SIZE (the ball's radius) and LAMP_GLOW first.
#ifndef LAMP_SIZE
#define LAMP_SIZE 0.1
#endif
#ifndef LAMP_GLOW
#define LAMP_GLOW vec3(160.0, 142.0, 116.0)
#endif
#include "analytic"

const int ROOM_WALLS = 0;
const int ROOM_LAMP = 1;
const int ROOM_BLOCK = 2;
const int ROOM_MIRROR = 3;
const int ROOM_BALL = 4;

vec4 lampBall() { return vec4(0.0, 2.3, -1.8, LAMP_SIZE); }

Hit intersect(vec3 ro, vec3 rd) {
  Hit h = hitRoom(ro, rd, vec3(0.0, 1.5, 0.0), vec3(3.0, 1.5, 2.5), ROOM_WALLS);
  h = nearer(h, hitBall(ro, rd, lampBall().xyz, lampBall().w, ROOM_LAMP));
  h = nearer(h, hitBox(ro, rd, vec3(-1.4, 0.6, -0.9), vec3(0.5, 0.6, 0.5), ROOM_BLOCK));
  h = nearer(h, hitBall(ro, rd, vec3(1.2, 0.6, -0.4), 0.6, ROOM_MIRROR));
  h = nearer(h, hitBall(ro, rd, vec3(0.0, 0.4, 1.0), 0.4, ROOM_BALL));
  return h;
}

Matter matterOf(int id, vec3 p) {
  if (id == ROOM_LAMP) return Matter(LAMP, LAMP_GLOW, 0.0);
  if (id == ROOM_BLOCK) return Matter(MATTE, vec3(0.78, 0.7, 0.25), 0.0);
  if (id == ROOM_MIRROR) return Matter(MIRROR, vec3(0.92), 0.0);
  if (id == ROOM_BALL) return Matter(MATTE, vec3(0.8), 0.0);
  if (p.z < -2.49) return Matter(MIRROR, vec3(0.9), 0.0);
  return Matter(MATTE, p.x < -2.99 ? vec3(0.8, 0.42, 0.12) : p.x > 2.99 ? vec3(0.12, 0.5, 0.55) : vec3(0.76, 0.75, 0.73), 0.0);
}

vec3 missLight(vec3 rd) { return vec3(0.0); }

// The path tracer defines this after the scene.
vec3 ballDirect(vec3 p, vec3 n, vec4 ball, vec2 xi);

vec3 directLight(vec3 p, vec3 n, vec2 xi) { return ballDirect(p, n, lampBall(), xi); }
