import { OCCLUSION_OUTPUT, occlusionView } from '../../demokit/occlusionView.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.2, 0.45, -0.2],
    distance: 5.2,
    focal: 2.3,
    yaw: 0.45,
    pitch: 0.42,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.1, 1.2],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Ambient occlusion', value: true },
    { kind: 'slider', id: 'reach', label: 'Reach', min: 0.2, max: 3, step: 0.1, value: 1.5 },
    occlusionView(),
  ],
  passes: [
    {
      fragment: `
#include "scenes/clutter"
#include "view"
#include "occlusion"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  float openness = 1.0;
  if (h.hit) {
    // The true answer: fire rays over the hemisphere and count the ones that get away.
    if (u_on > 0.5) openness = tracedOpenness(h.p, h.n, u_reach, gl_FragCoord.xy);
    col = shadeOccluded(h.p, h.n, h.v, h.s, openness);
  }
  ${OCCLUSION_OUTPUT}
}`,
    },
  ],
};

export default demo;
