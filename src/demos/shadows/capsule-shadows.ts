import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [-0.9, 0.5, -0.5],
    distance: 4.6,
    focal: 2.2,
    yaw: 2.45,
    pitch: 0.5,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Shadow', options: ['Traced ray', 'Capsules'], value: 1 },
    { kind: 'slider', id: 'sharp', label: 'Sharpness', min: 2, max: 40, step: 1, value: 5 },
  ],
  passes: [
    {
      fragment: `
// A clear day with a low sun, so the figure throws a long shadow.
#define SUN_DIR normalize(vec3(0.6, 0.55, 0.35))
#define SUN_COL vec3(2.6, 2.4, 2.1)
#include "scenes/figure"
#include "view"
#include "capsule"
#include "shadowrays"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    float lit = 1.0;
    if (u_method < 0.5) {
      lit = rayShadow(h.p, h.n, SUN_DIR);
    } else {
      // One formula for each capsule. The edge gets softer as the shadow gets longer, for free.
      for (int i = 0; i < CAPSULES; i++) {
        vec3 a = CAPSULE_A[i].xyz;
        if (sdCapsule(h.p, a, CAPSULE_B[i], CAPSULE_A[i].w) < 0.01) continue;
        lit = min(lit, capsuleLight(h.p, SUN_DIR, a, CAPSULE_B[i], CAPSULE_A[i].w, u_sharp, 0.0));
      }
    }
    col = shadeLit(h.n, h.v, h.s, lit);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
