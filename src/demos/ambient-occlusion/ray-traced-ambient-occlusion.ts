import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import { OCCLUSION_OUTPUT, occlusionView } from '../../demokit/occlusionView.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.3, 0.75, -0.6],
    distance: 4.6,
    focal: 2.4,
    yaw: 0.2,
    pitch: 0.2,
    yawRange: [-0.9, 0.9],
    pitchRange: [0.05, 0.7],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Method', options: ['Screen space', 'Ray traced'], value: 1 },
    occlusionView(1),
  ],
  passes: [
    gbufferPass('scenes/shelf'),
    {
      inputs: GBUFFER,
      fragment: `
#include "scenes/shelf"
#include "ssao"
#include "occlusion"
const float REACH = 2.0;
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  float openness = 1.0;
  if (g.hit) {
    vec2 xi = rand2(gl_FragCoord.xy, u_frame);
    // Screen space knows only what the camera sees. Rays reach the shelf above the frame
    // and the crate behind the screen.
    openness = u_method > 0.5
      ? tracedOpenness(g.p, g.n, REACH, gl_FragCoord.xy)
      : groundTruthOpenness(g, gl_FragCoord.xy / u_res, REACH, xi);
    col = OCCLUDE(g, openness);
  }
  ${OCCLUSION_OUTPUT}
}`,
    },
  ],
};

export default demo;
