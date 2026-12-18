import { OCCLUSION_OUTPUT, occlusionView } from '../../demokit/occlusionView.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.75, 0],
    distance: 3.3,
    focal: 2.3,
    yaw: 0.9,
    pitch: 0.5,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'on', off: 0 },
  controls: [{ kind: 'toggle', id: 'on', label: 'Capsule occlusion', value: true }, occlusionView()],
  passes: [
    {
      fragment: `
#include "scenes/figure"
#include "view"
#include "capsule"
// Most of the sky's light comes from overhead. This is the middle of it.
const vec3 SKY_MAIN = normalize(vec3(0.2, 1.0, 0.25));
// How wide the cone of sky light is. A small number gives a wide cone and a very soft shadow.
const float SOFTNESS = 1.1;
// The sky lights from all round, so even the middle of the shadow keeps some light.
const float DARKEST = 0.4;

// How much of a wide cone of sky light one capsule lets through.
float capsuleOpenness(vec3 p, vec3 a, vec3 b, float r) {
  return mix(DARKEST, 1.0, capsuleLight(p, SKY_MAIN, a, b, r, SOFTNESS, 0.5));
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  float openness = 1.0;
  if (h.hit) {
    // The capsules shade the ground. The figure keeps its own shading.
    if (u_on > 0.5 && h.id == 0) {
      for (int i = 0; i < CAPSULES; i++) {
        openness = min(openness, capsuleOpenness(h.p, CAPSULE_A[i].xyz, CAPSULE_B[i], CAPSULE_A[i].w));
      }
    }
    col = shadeOccluded(h.p, h.n, h.v, h.s, openness);
  }
  ${OCCLUSION_OUTPUT}
}`,
    },
  ],
};

export default demo;
