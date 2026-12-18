import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.9, -0.3],
    distance: 6.9,
    focal: 2.4,
    yaw: 0,
    pitch: 0.16,
    yawRange: [-0.3, 0.3],
    pitchRange: [0.08, 0.4],
  },
  compare: { control: 'method', off: 0 },
  controls: [{ kind: 'choice', id: 'method', label: 'Rays are aimed', options: ['At the lamps', 'By the surface', 'Both ways, weighted'], value: 2 }],
  passes: [
    {
      fragment: `
#include "analytic"
#include "brdf"
#include "camera"
const int LAMPS = 4;
const int PLATES = 4;
// The plates are tilted for a camera here, so that each one mirrors the row of lamps.
const vec3 EYE = vec3(0.0, 2.0, 6.5);
const vec3 LAMP_ROW = vec3(0.0, 2.3, -2.2);

// Four lamps from tiny to large. Each gives the same total light, so the tiny one is far brighter to look at.
vec4 lampBall(int i) {
  float size = i == 0 ? 0.03 : i == 1 ? 0.1 : i == 2 ? 0.26 : 0.6;
  return vec4(LAMP_ROW + vec3(-2.7 + 1.8 * float(i), 0.0, 0.0), size);
}
vec3 lampGlow(int i) {
  vec4 ball = lampBall(i);
  vec3 tint = i == 0 ? vec3(1.0, 0.5, 0.3) : i == 1 ? vec3(1.0, 0.9, 0.4) : i == 2 ? vec3(0.4, 1.0, 0.6) : vec3(0.4, 0.6, 1.0);
  return tint * 0.6 / (ball.w * ball.w);
}

// Four long plates from smooth at the back to rough at the front.
vec3 plateCentre(int i) { return vec3(0.0, 0.2 + 0.24 * float(3 - i), 1.4 - 0.95 * float(3 - i)); }
float plateRough(int i) { return i == 0 ? 0.03 : i == 1 ? 0.08 : i == 2 ? 0.16 : 0.3; }
vec3 plateNormal(int i) {
  vec3 c = plateCentre(i);
  return normalize(normalize(EYE - c) + normalize(LAMP_ROW - c));
}

// The lamp a ray runs into, or -1.
int lampOn(vec3 ro, vec3 rd) {
  int found = -1;
  float best = 1e9;
  for (int i = 0; i < LAMPS; i++) {
    vec4 ball = lampBall(i);
    float t = ballHit(ro, rd, ball.xyz, ball.w);
    if (t > 0.0 && t < best) {
      best = t;
      found = i;
    }
  }
  return found;
}

// The share of a lamp's light that a plate sends toward the eye, for light from direction l.
vec3 reflects(vec3 n, vec3 v, vec3 l, float a) {
  float nl = dot(n, l);
  if (nl <= 0.0) return vec3(0.0);
  vec3 facet = normalize(v + l);
  return fresnelSchlick(dot(v, facet), vec3(0.85)) * distributionGGX(dot(n, facet), a) *
         visibilitySmith(max(dot(n, v), 1e-3), nl, a) * nl;
}

// The chance that "aim at the lamps" picks direction l: one lamp in four, then any point of its disc.
float lampChance(vec3 p, vec3 l) {
  int i = lampOn(p, l);
  if (i < 0) return 0.0;
  vec4 ball = lampBall(i);
  vec3 toward = ball.xyz - p;
  float cosEdge = sqrt(max(1.0 - ball.w * ball.w / dot(toward, toward), 0.0));
  return 1.0 / (float(LAMPS) * 2.0 * PI * (1.0 - cosEdge));
}

// The chance that "aim by the surface" picks direction l.
float surfaceChance(vec3 n, vec3 v, vec3 l, float a) {
  vec3 facet = normalize(v + l);
  return distributionGGX(dot(n, facet), a) * max(dot(n, facet), 0.0) / (4.0 * max(dot(v, facet), 1e-4));
}

vec3 plateLight(vec3 p, vec3 n, vec3 v, float rough) {
  float a = rough * rough;
  vec2 xi = rand2(gl_FragCoord.xy, u_frame);
  vec2 xj = rand2(gl_FragCoord.xy + 91.0, u_frame);
  vec3 sum = vec3(0.0);
  // Way 1: aim at a lamp. Good for a small lamp. Poor on a smooth plate, which reflects in one direction only.
  if (u_method < 0.5 || u_method > 1.5) {
    int i = min(int(xj.x * float(LAMPS)), LAMPS - 1);
    vec4 ball = lampBall(i);
    vec3 toward = ball.xyz - p;
    float cosEdge = sqrt(max(1.0 - ball.w * ball.w / dot(toward, toward), 0.0));
    vec3 l = coneToward(normalize(toward), cosEdge, xi);
    float mine = lampChance(p, l);
    int found = lampOn(p, l);
    if (found >= 0 && mine > 0.0) {
      float other = u_method > 1.5 ? surfaceChance(n, v, l, a) : 0.0;
      sum += lampGlow(found) * reflects(n, v, l, a) / (mine + other);
    }
  }
  // Way 2: aim where the plate reflects. Good on a smooth plate. Poor for a small lamp, which few rays find.
  if (u_method > 0.5) {
    vec3 facet = basisFrom(n) * sampleGGX(xj, a);
    vec3 l = reflect(-v, facet);
    int found = lampOn(p, l);
    float mine = surfaceChance(n, v, l, a);
    if (found >= 0 && mine > 0.0) {
      float other = u_method > 1.5 ? lampChance(p, l) : 0.0;
      sum += lampGlow(found) * reflects(n, v, l, a) / (mine + other);
    }
  }
  // With both ways, each ray's result is divided by the sum of the two chances for its direction.
  // A ray from the way that suits the case then counts for most.
  return sum;
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  vec3 col = vec3(0.012);
  float best = 1e9;
  int lamp = lampOn(ro, rd);
  if (lamp >= 0) {
    vec4 ball = lampBall(lamp);
    best = ballHit(ro, rd, ball.xyz, ball.w);
    col = lampGlow(lamp);
  }
  for (int i = 0; i < PLATES; i++) {
    vec3 n = plateNormal(i);
    vec2 at;
    Hit h = hitCard(ro, rd, plateCentre(i), vec3(3.4, 0.0, 0.0), 0.42 * normalize(cross(n, vec3(1.0, 0.0, 0.0))), i, at);
    if (h.t > 0.0 && h.t < best) {
      best = h.t;
      col = vec3(0.01) + plateLight(ro + rd * h.t, n, -rd, plateRough(i));
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
