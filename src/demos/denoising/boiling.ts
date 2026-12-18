import { atrousPasses, blendPasses, PARLOUR, PARLOUR_CAMERA, showPass, sightPass, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// One filter over a single frame. Its input is new noise in each frame, so its output is a
// new set of blotches in each frame.
const alone = atrousPasses({ name: 'alone', input: 'noisy', steps: 3, stop: '0.0' });
// The same filter after a blend over time. Its input hardly changes from frame to frame.
const steady = atrousPasses({ name: 'steady', input: 'keptLit', steps: 3, stop: '0.0' });

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'history', off: 0 },
  animate: true,
  controls: [{ kind: 'toggle', id: 'history', label: 'Blend over time before the filter', value: true }],
  passes: [
    sightPass(PARLOUR),
    ...alone.passes,
    ...blendPasses({ name: 'kept', share: '0.06' }),
    variancePass('kept'),
    ...steady.passes,
    showPass({
      inputs: [alone.output, steady.output],
      shade: `light = u_history > 0.5 ? texelFetch(u_${steady.output}, here, 0).rgb : texelFetch(u_${alone.output}, here, 0).rgb;`,
    }),
  ],
};

export default demo;
