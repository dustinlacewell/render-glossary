import type { DemoSpec } from '../types.ts';

const SCENE = `
// The slider turns the sun around the object.
vec3 lightDirection() { return normalize(vec3(cos(u_turn) * 0.75, 0.6, sin(u_turn) * 0.75)); }
#define SUN_DIR lightDirection()
#define BOUNCE_RAYS 6
#include "scenes/rings"
#include "view"
#include "bounce"
#include "sh"`;

const demo: DemoSpec = {
  camera: {
    target: [0, 1.3, 0],
    distance: 3.8,
    focal: 2.3,
    yaw: 0.6,
    pitch: 0.3,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.3],
  },
  compare: { control: 'transfer', off: 0 },
  controls: [
    { kind: 'choice', id: 'transfer', label: 'Each point knows', options: ['Which way it faces', 'What blocks its light'], value: 1 },
    { kind: 'slider', id: 'turn', label: 'Turn the light', min: 0, max: 6.28, step: 0.01, value: 0.8 },
  ],
  passes: [
    {
      // The light of the sky and the sun as nine numbers for each colour. This is all that changes when the light turns.
      target: 'sh',
      fragment: `${SCENE}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  if (at.y > 0 || at.x > 8) {
    fragColor = vec4(0.0);
    return;
  }
  const int DIRECTIONS = 128;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < DIRECTIONS; i++) {
    vec3 d = sphereDirection(i, DIRECTIONS, vec2(0.0));
    sum += skyDome(d) * shBasis(at.x, d);
  }
  fragColor = vec4(sum * 4.0 * PI / float(DIRECTIONS) + SUN_COL * shBasis(at.x, SUN_DIR), 1.0);
}`,
    },
    {
      inputs: ['sh'],
      fragment: `${SCENE}
vec3 stored(int k) { return texelFetch(u_sh, ivec2(k, 0), 0).rgb; }

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    // The transfer of a point: nine numbers that say how much light from each broad direction
    // reaches it. It holds the point's own shadows. It does not depend on the light, so it can be
    // worked out once and stored. Here it is worked out again each frame with a few rays.
    float transfer[9];
    for (int k = 0; k < 9; k++) transfer[k] = 0.0;
    if (u_transfer > 0.5) {
      for (int i = 0; i < BOUNCE_RAYS; i++) {
        vec3 d = cosineDirection(h.n, rayRandom(gl_FragCoord.xy, i));
        int id;
        if (trace(h.p + h.n * 0.01, d, id) >= 0.0) continue;
        for (int k = 0; k < 9; k++) transfer[k] += shBasis(k, d) * PI / float(BOUNCE_RAYS);
      }
    } else {
      for (int k = 0; k < 9; k++) transfer[k] = shCosine(k) * shBasis(k, h.n);
    }
    // Lighting is then nine multiplications for each colour.
    vec3 light = vec3(0.0);
    for (int k = 0; k < 9; k++) light += stored(k) * transfer[k];
    col = h.s.albedo * max(light, 0.0) / PI;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
