// A room for the denoising demos. Its walls and floor carry patterns, so a filter that blurs a
// surface's own colour shows at once. A red ball slides from side to side.
// A demo may set these first: LAMP_SIZE, LAMP_GLOW, LAMP_LEVEL (a factor on the glow, which may use
// sceneTime), LAMP_SWING (how far the lamp swings from side to side, in metres), MOVER_SPEED, and
// PARLOUR_MIRROR (the still ball becomes a mirror).
#ifndef LAMP_SIZE
#define LAMP_SIZE 0.3
#endif
#ifndef LAMP_GLOW
#define LAMP_GLOW vec3(30.0, 26.5, 22.0)
#endif
#ifndef LAMP_LEVEL
#define LAMP_LEVEL 1.0
#endif
#ifndef LAMP_SWING
#define LAMP_SWING 0.0
#endif
#ifndef MOVER_SPEED
#define MOVER_SPEED 0.8
#endif
// Tells the shared code that things in this scene change place: see movedSince.
#define SCENE_MOVES
#include "analytic"

const int PARLOUR_WALLS = 0;
const int PARLOUR_LAMP = 1;
const int PARLOUR_BLOCK = 2;
const int PARLOUR_BALL = 3;
const int PARLOUR_MOVER = 4;

// The moment the scene is drawn at. A pass sets it before it traces.
float sceneTime = 0.0;

vec3 moverAt(float time) { return vec3(1.7 * sin(MOVER_SPEED * time), 0.45, 1.1); }

// How far the object with this id moved between two moments.
vec3 lampAt(float time) { return vec3(0.2 + LAMP_SWING * sin(1.3 * time), 2.35, -0.2); }

vec3 movedSince(int id, float before, float now) {
  if (id == PARLOUR_MOVER) return moverAt(now) - moverAt(before);
  if (id == PARLOUR_LAMP) return lampAt(now) - lampAt(before);
  return vec3(0.0);
}

vec4 lampBall() { return vec4(lampAt(sceneTime), LAMP_SIZE); }

Hit intersect(vec3 ro, vec3 rd) {
  Hit h = hitRoom(ro, rd, vec3(0.0, 1.5, 0.0), vec3(3.0, 1.5, 2.5), PARLOUR_WALLS);
  h = nearer(h, hitBall(ro, rd, lampBall().xyz, lampBall().w, PARLOUR_LAMP));
  h = nearer(h, hitBox(ro, rd, vec3(-1.6, 0.6, -1.0), vec3(0.5, 0.6, 0.5), PARLOUR_BLOCK));
  h = nearer(h, hitBall(ro, rd, vec3(1.3, 0.6, -0.8), 0.6, PARLOUR_BALL));
  h = nearer(h, hitBall(ro, rd, moverAt(sceneTime), 0.45, PARLOUR_MOVER));
  return h;
}

// Brick courses on a wall. "at" is the place on the wall: along it, then up.
vec3 bricks(vec2 at) {
  float course = floor(at.y / 0.25);
  float along = at.x / 0.6 + 0.5 * mod(course, 2.0);
  vec2 inBrick = fract(vec2(along, at.y / 0.25));
  bool mortar = inBrick.x < 0.05 || inBrick.y < 0.12;
  vec3 clay = vec3(0.72, 0.36, 0.2) * (0.8 + 0.4 * hash12(vec2(floor(along), course)));
  return mortar ? vec3(0.8, 0.78, 0.72) : clay;
}

vec3 wallColour(vec3 p) {
  // The floor: two tones of wood in squares.
  if (p.y < 0.01) return mix(vec3(0.5, 0.36, 0.24), vec3(0.8, 0.72, 0.6), chequer(p, 0.5));
  // The back wall: striped paper.
  if (p.z < -2.49) return fract(p.x / 0.5) < 0.5 ? vec3(0.8, 0.78, 0.7) : vec3(0.36, 0.5, 0.6);
  if (p.x < -2.99) return bricks(p.zy);
  // The right wall: paint, darker below a rail.
  if (p.x > 2.99) return p.y < 1.0 ? vec3(0.1, 0.34, 0.38) : abs(p.y - 1.04) < 0.04 ? vec3(0.85, 0.8, 0.7) : vec3(0.2, 0.58, 0.6);
  return vec3(0.78, 0.77, 0.74);
}

Matter matterOf(int id, vec3 p) {
  if (id == PARLOUR_LAMP) return Matter(LAMP, LAMP_GLOW * (LAMP_LEVEL), 0.0);
  if (id == PARLOUR_BLOCK) return Matter(MATTE, vec3(0.82, 0.72, 0.25), 0.0);
#ifdef PARLOUR_MIRROR
  if (id == PARLOUR_BALL) return Matter(MIRROR, vec3(0.92), 0.0);
#else
  if (id == PARLOUR_BALL) return Matter(MATTE, vec3(0.8), 0.0);
#endif
  // The moving ball is red with a white band, so that a blurred copy of it is easy to tell.
  if (id == PARLOUR_MOVER) return Matter(MATTE, abs(p.y - 0.45) < 0.09 ? vec3(0.9) : vec3(0.82, 0.16, 0.12), 0.0);
  return Matter(MATTE, wallColour(p), 0.0);
}

vec3 missLight(vec3 rd) { return vec3(0.0); }

// The path tracer defines this after the scene.
vec3 ballDirect(vec3 p, vec3 n, vec4 ball, vec2 xi);

vec3 directLight(vec3 p, vec3 n, vec2 xi) { return ballDirect(p, n, lampBall(), xi); }
