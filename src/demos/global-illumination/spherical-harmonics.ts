import type { DemoSpec } from '../types.ts';

const SCENE = `
#include "scenes/alley"
#include "view"
#include "bounce"
#include "sh"
// The point in the air whose light is stored.
const vec3 PROBE = vec3(0.0, 1.6, 1.6);`;

const demo: DemoSpec = {
  camera: {
    target: [0, 1.5, 1.6],
    distance: 5.2,
    focal: 2.2,
    yaw: 0,
    pitch: 0.12,
    yawRange: [-0.4, 0.4],
    pitchRange: [0.0, 0.6],
  },
  compare: { control: 'store', off: 0 },
  controls: [
    { kind: 'choice', id: 'store', label: 'Light at the ball', options: ['The real light', 'Spherical harmonics'], value: 1 },
    { kind: 'choice', id: 'bands', label: 'Stored for each colour', options: ['1 number', '4 numbers', '9 numbers'], value: 2 },
    { kind: 'choice', id: 'view', label: 'Ball shows', options: ['Light arriving', 'A matte surface'], value: 0 },
  ],
  passes: [
    {
      // Nine numbers for each colour. Texel k holds how much of basis function k the light at the probe has.
      target: 'sh',
      fragment: `
#define BOUNCE_RAYS 1
${SCENE}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  if (at.y > 0 || at.x > 8) {
    fragColor = vec4(0.0);
    return;
  }
  const int DIRECTIONS = 96;
  vec2 turn = rayRandom(vec2(7.0, 3.0), 0);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < DIRECTIONS; i++) {
    vec3 d = sphereDirection(i, DIRECTIONS, turn);
    sum += arrivingLight(PROBE, d, 2, turn + float(i) * 0.013) * shBasis(at.x, d);
  }
  sum *= 4.0 * PI / float(DIRECTIONS);
  // The sun is a point of light. It adds straight to each number when the probe can see it.
  int id;
  if (trace(PROBE, SUN_DIR, id) < 0.0) sum += SUN_COL * shBasis(at.x, SUN_DIR);
  fragColor = vec4(sum, 1.0);
}`,
    },
    {
      inputs: ['sh'],
      fragment: `
#define BOUNCE_RAYS 3
${SCENE}
#include "lightprobes"

vec3 stored(int k) { return texelFetch(u_sh, ivec2(k, 0), 0).rgb; }

// The light that arrives from direction d, rebuilt from the stored numbers.
vec3 shArriving(vec3 d, int count) {
  vec3 sum = vec3(0.0);
  for (int k = 0; k < count; k++) sum += stored(k) * shBasis(k, d);
  return sum;
}

// What a matte surface that faces n gathers, rebuilt from the same numbers.
vec3 shGathered(vec3 n, int count) {
  vec3 sum = vec3(0.0);
  for (int k = 0; k < count; k++) sum += stored(k) * shCosine(k) * shBasis(k, n);
  return sum / PI;
}

float sunSeen() {
  int id;
  return trace(PROBE, SUN_DIR, id) < 0.0 ? 1.0 : 0.0;
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec2 key = gl_FragCoord.xy;
  vec3 col = sky(-h.v);
  if (h.hit) col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 2, key));
  vec3 ro = camPos();
  vec3 rd = -h.v;
  float t = ballHit(ro, rd, PROBE, 0.9);
  if (t > 0.0 && (!h.hit || t < distance(h.p, ro))) {
    // Every point of the ball shows the light for one direction: the direction that point faces.
    vec3 n = normalize(ro + rd * t - PROBE);
    int count = shCount(int(u_bands) + 1);
    bool arriving = u_view < 0.5;
    float towardSun = max(dot(n, SUN_DIR), 0.0);
    if (u_store > 0.5) {
      col = arriving ? shArriving(n, count) : 0.85 * shGathered(n, count);
    } else if (arriving) {
      col = arrivingLight(PROBE, n, 2, rayRandom(key, 0)) + sunSeen() * SUN_COL * 12.0 * smoothstep(0.997, 0.999, towardSun);
    } else {
      col = 0.85 * (probeLight(PROBE, n, 2, key) + sunSeen() * SUN_COL * towardSun / PI);
    }
    col = max(col, 0.0);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
