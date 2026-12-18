#include "occlusion"
// Light that bounces. Include after a scene.
// Here the sky is a light like any other: a ray has to get out to gather it. No flat ambient colour.
// Every function returns the light of one frame from a few random rays. The runner averages the frames.

#ifndef BOUNCE_RAYS
#define BOUNCE_RAYS 6
#endif
const int MAX_BOUNCES = 6;

// The random pair for ray i of this frame. "key" says whose rays these are: a pixel, a texel, a probe.
// Two things with the same key fire the same rays.
vec2 rayRandom(vec2 key, int i) {
  return rand2(key, u_frame, i, BOUNCE_RAYS);
}

// What a matte surface sends back from the sun alone.
vec3 sunBounce(vec3 p, vec3 n, Surface s) {
  float nl = dot(n, SUN_DIR);
  if (nl <= 0.0) return vec3(0.0);
  return s.albedo * (1.0 - s.metal) / PI * SUN_COL * nl * sunShadow(p + n * 0.01);
}

// The light that arrives along one ray. The path may meet up to "bounces" surfaces.
// At each one it picks up the sun's light and the surface's own glow, then leaves in a random direction.
// A path that gets out gathers the sky. With 0 bounces only the sky counts.
vec3 arrivingLight(vec3 ro, vec3 rd, int bounces, vec2 xi) {
  vec3 sum = vec3(0.0);
  vec3 weight = vec3(1.0);
  for (int b = 0; b <= MAX_BOUNCES; b++) {
    int id;
    float t = trace(ro, rd, id);
    if (t < 0.0) return sum + weight * skyDome(rd);
    if (b >= bounces) break;
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    Surface s = surfaceOf(id, p);
    sum += weight * (sunBounce(p, n, s) + s.emit);
    weight *= s.albedo * (1.0 - s.metal);
    xi = hash22(xi * 517.3 + float(b) + 1.7);
    ro = p + n * 0.01;
    rd = cosineDirection(n, xi);
  }
  return sum;
}

// The mean light that arrives at a surface point, over the directions it faces.
// A matte surface sends back its own colour times this.
vec3 gatheredLight(vec3 p, vec3 n, int bounces, vec2 key) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < BOUNCE_RAYS; i++) {
    vec2 xi = rayRandom(key, i);
    sum += arrivingLight(p + n * 0.01, cosineDirection(n, xi), bounces, xi);
  }
  return sum / float(BOUNCE_RAYS);
}

// The same for a point in the air. A probe at that point stores this for every n.
vec3 probeLight(vec3 probe, vec3 n, int bounces, vec2 key) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < BOUNCE_RAYS; i++) {
    vec2 xi = rayRandom(key, i);
    sum += arrivingLight(probe, cosineDirection(n, xi), bounces, xi);
  }
  return sum / float(BOUNCE_RAYS);
}

// Sun, the surface's own glow, and gathered light in place of the flat ambient colour.
vec3 shadeGathered(vec3 p, vec3 n, vec3 v, Surface s, vec3 gathered) {
  return shadeSun(p, n, v, s) + s.albedo * (1.0 - s.metal) * gathered + s.emit;
}

// Is the straight line between two points clear?
bool clearBetween(vec3 a, vec3 b) {
  vec3 d = b - a;
  float len = length(d);
  d /= len;
  float t = 0.03;
  for (int i = 0; i < 32; i++) {
    float h = map(a + d * t).x;
    if (h < 0.004) return false;
    t += h;
    if (t >= len - 0.03) return true;
  }
  return true;
}
