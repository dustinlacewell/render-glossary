import { atrousPasses, blendPasses, GUIDES, type Sight, showPass, sightPass, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// A room with a mirror wall and a small, very bright lamp. One path in thousands finds the lamp
// by way of the mirror and brings back a huge value.
const SIGHT: Sight = { scene: 'rayscenes/mirrorroom' };
const raw = atrousPasses({ name: 'raw', input: 'rawKeptLit', steps: 4, stop: '1.2' });
const calm = atrousPasses({ name: 'calm', input: 'calmKeptLit', steps: 4, stop: '1.2' });

const demo: DemoSpec = {
  camera: {
    target: [0.6, 0.9, 0],
    distance: 6.2,
    focal: 2.2,
    yaw: -0.15,
    pitch: 0.24,
    yawRange: [-0.45, 0.45],
    pitchRange: [0.0, 0.5],
  },
  compare: { control: 'suppress', off: 0 },
  animate: true,
  controls: [{ kind: 'toggle', id: 'suppress', label: 'Firefly suppression', value: true }],
  passes: [
    sightPass(SIGHT),
    {
      // Before any filter runs: no pixel may be brighter than the brightest of the eight around it.
      // A true bright area has bright neighbours and passes. A lone firefly does not.
      target: 'calmed',
      inputs: [...GUIDES, 'noisy'],
      fragment: `
#include "guides"
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec4 own = texelFetch(u_noisy, here, 0);
  float most = 0.0;
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++) {
      ivec2 at = here + ivec2(x, y);
      if ((x == 0 && y == 0) || !onScreen(at)) continue;
      most = max(most, luma(texelFetch(u_noisy, at, 0).rgb));
    }
  fragColor = vec4(own.rgb * min(1.0, most / max(luma(own.rgb), 1e-6)), own.a);
}`,
    },
    ...blendPasses({ name: 'rawKept', share: '0.06' }),
    variancePass('rawKept'),
    ...raw.passes,
    ...blendPasses({ name: 'calmKept', input: 'calmed', share: '0.06' }),
    variancePass('calmKept'),
    ...calm.passes,
    showPass({
      inputs: [raw.output, calm.output],
      shade: `light = u_suppress > 0.5 ? texelFetch(u_${calm.output}, here, 0).rgb : texelFetch(u_${raw.output}, here, 0).rgb;`,
    }),
  ],
};

export default demo;
