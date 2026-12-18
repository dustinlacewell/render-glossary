import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import { OCCLUSION_OUTPUT, occlusionView } from '../../demokit/occlusionView.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.8, 0.35, -0.1],
    distance: 3.4,
    focal: 2.2,
    yaw: -0.25,
    pitch: 0.5,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.15, 1.2],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Method', options: ['Traced rays', 'GTAO'], value: 1 },
    occlusionView(1),
  ],
  passes: [
    gbufferPass('scenes/clutter'),
    {
      inputs: GBUFFER,
      fragment: `
#include "scenes/clutter"
#include "ssao"
#include "occlusion"
const float REACH = 0.8;
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  float openness = 1.0;
  if (g.hit) {
    vec2 xi = rand2(gl_FragCoord.xy, u_frame);
    openness = u_method > 0.5
      ? groundTruthOpenness(g, gl_FragCoord.xy / u_res, REACH, xi)
      : tracedOpenness(g.p, g.n, REACH, gl_FragCoord.xy);
    col = OCCLUDE(g, openness);
  }
  ${OCCLUSION_OUTPUT}
}`,
    },
  ],
};

export default demo;
