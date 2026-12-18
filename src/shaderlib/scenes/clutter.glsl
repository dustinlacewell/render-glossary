// A still life on the ground under an overcast sky: stacked blocks, a ball, a ring, a post and three cubes.
// Many things touch, so there are many creases for ambient occlusion to darken.
// Define CLUTTER_ALBEDO to paint everything one colour. ballShift moves the ball along x.
#include "overcast"
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

float ballShift = 0.0;
const vec3 BALL_HOME = vec3(0.45, 0.45, 0.35);

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.5, -1.9), vec3(4.0, 1.5, 0.1)), 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(-0.9, 0.4, -0.1), vec3(0.6, 0.4, 0.5)) - 0.015, 2.0));
  vec3 q = p - vec3(-0.85, 1.0, -0.05);
  q.xz = mat2(0.94, -0.34, 0.34, 0.94) * q.xz;
  d = nearer(d, vec2(sdBox(q, vec3(0.35, 0.2, 0.3)) - 0.015, 3.0));
  d = nearer(d, vec2(length(p - BALL_HOME - vec3(ballShift, 0.0, 0.0)) - 0.45, 4.0));
  d = nearer(d, vec2(sdTorus(p - vec3(1.45, 0.18, -0.3), 0.5, 0.18), 5.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.95, 0.6, -1.2), 0.3, 0.6), 6.0));
  vec3 c = p - vec3(-0.25, 0.15, 1.15);
  c.x -= 0.42 * clamp(round(c.x / 0.42), 0.0, 2.0);
  d = nearer(d, vec2(sdBox(c, vec3(0.15)) - 0.01, 7.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
#ifdef CLUTTER_ALBEDO
  return matte(vec3(CLUTTER_ALBEDO));
#else
  if (id == 0) return matte(vec3(0.62, 0.6, 0.56));
  if (id == 1) return matte(vec3(0.72, 0.7, 0.66));
  if (id == 2) return matte(vec3(0.78, 0.74, 0.66));
  if (id == 3) return matte(vec3(0.75, 0.42, 0.3));
  if (id == 4) return matte(vec3(0.8, 0.8, 0.82));
  if (id == 5) return matte(vec3(0.3, 0.5, 0.7));
  if (id == 6) return matte(vec3(0.5, 0.62, 0.42));
  return matte(vec3(0.82, 0.72, 0.4));
#endif
}

#include "shading"
