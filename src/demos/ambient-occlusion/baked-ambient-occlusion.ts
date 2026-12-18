import { OCCLUSION_OUTPUT, occlusionView } from '../../demokit/occlusionView.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  animate: true,
  camera: {
    target: [0.6, 0.3, 0.3],
    distance: 4.4,
    focal: 2.2,
    yaw: 0.1,
    pitch: 0.75,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.2, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Occlusion', options: ['Baked', 'Live'], value: 1 },
    occlusionView(),
  ],
  passes: [
    {
      fragment: `
#include "scenes/clutter"
#include "view"
#include "occlusion"
void main() {
  // The ball rolls from side to side.
  float shift = 0.9 + 0.9 * sin(u_time * 0.9);
  ballShift = shift;
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  float openness = 1.0;
  if (h.hit) {
    vec3 at = h.p;
    if (u_method < 0.5) {
      // Baked: the occlusion was worked out once, with the ball at its start place.
      // The ball's own occlusion moves with the ball. The mark it left on the ground does not.
      ballShift = 0.0;
      if (h.id == 4) at.x -= shift;
    }
    openness = fieldOpenness(at, h.n);
    ballShift = shift;
    col = shadeOccluded(h.p, h.n, h.v, h.s, openness);
  }
  ${OCCLUSION_OUTPUT}
}`,
    },
  ],
};

export default demo;
