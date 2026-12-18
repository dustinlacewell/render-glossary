import { atrousPasses, blendPasses, PARLOUR, PARLOUR_CAMERA, showPass, sightPass, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

const filter = atrousPasses({ name: 'clean', input: 'keptLit', steps: 5, stop: '1.2' });

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'denoise', off: 0 },
  animate: true,
  controls: [{ kind: 'toggle', id: 'denoise', label: 'Denoiser', value: true }],
  passes: [
    sightPass(PARLOUR),
    ...blendPasses({ name: 'kept', share: '0.06' }),
    variancePass('kept'),
    ...filter.passes,
    showPass({
      inputs: ['noisy', filter.output],
      // Both sides get the same one ray for each pixel in each frame.
      shade: `light = u_denoise > 0.5 ? texelFetch(u_${filter.output}, here, 0).rgb : texelFetch(u_noisy, here, 0).rgb;`,
    }),
  ],
};

export default demo;
