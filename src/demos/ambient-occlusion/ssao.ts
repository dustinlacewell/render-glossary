import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import { OCCLUSION_OUTPUT, occlusionView } from '../../demokit/occlusionView.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.4, 0.7, -0.2],
    distance: 5.4,
    focal: 2.2,
    yaw: 0.75,
    pitch: 0.36,
    yawRange: [0.1, 1.3],
    pitchRange: [0.1, 1.0],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'SSAO', value: true },
    { kind: 'choice', id: 'kernel', label: 'Sample points', options: ['Full sphere', 'Hemisphere'], value: 1 },
    { kind: 'slider', id: 'radius', label: 'Radius', min: 0.1, max: 1.5, step: 0.05, value: 0.6 },
    occlusionView(),
  ],
  passes: [
    gbufferPass('scenes/stairs'),
    {
      inputs: GBUFFER,
      fragment: `
#include "scenes/stairs"
#include "ssao"
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  float openness = 1.0;
  if (g.hit) {
    if (u_on > 0.5) openness = pointOpenness(g, u_radius, u_kernel > 0.5, rand2(gl_FragCoord.xy, u_frame));
    col = OCCLUDE(g, openness);
  }
  ${OCCLUSION_OUTPUT}
}`,
    },
  ],
};

export default demo;
