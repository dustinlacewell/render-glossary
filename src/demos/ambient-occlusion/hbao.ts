import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import { OCCLUSION_OUTPUT, occlusionView } from '../../demokit/occlusionView.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.2, 1.1, -0.5],
    distance: 6.2,
    focal: 2.1,
    yaw: 0.5,
    pitch: 0.16,
    yawRange: [-1.0, 1.0],
    pitchRange: [0.04, 0.8],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'HBAO', value: true },
    { kind: 'slider', id: 'radius', label: 'Radius', min: 0.1, max: 2, step: 0.05, value: 1.1 },
    occlusionView(),
  ],
  passes: [
    gbufferPass('scenes/colonnade'),
    {
      inputs: GBUFFER,
      fragment: `
#include "scenes/colonnade"
#include "ssao"
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  float openness = 1.0;
  if (g.hit) {
    vec2 uv = gl_FragCoord.xy / u_res;
    if (u_on > 0.5) openness = horizonOpenness(g, uv, u_radius, rand2(gl_FragCoord.xy, u_frame));
    col = OCCLUDE(g, openness);
  }
  ${OCCLUSION_OUTPUT}
}`,
    },
  ],
};

export default demo;
