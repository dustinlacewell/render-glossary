import { blendPasses, FRAMES_LABEL, PARLOUR, PARLOUR_CAMERA, showPass, sightPass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'blend', off: 0 },
  animate: true,
  controls: [
    { kind: 'toggle', id: 'blend', label: 'Blend with earlier frames', value: true },
    { kind: 'slider', id: 'frames', label: FRAMES_LABEL, min: 2, max: 64, step: 1, value: 24 },
  ],
  passes: [
    sightPass(PARLOUR),
    // Each frame gets a small share of the result. The rest is what was kept from before.
    ...blendPasses({ name: 'kept', share: '1.0 / u_frames' }),
    showPass({
      inputs: ['noisy', 'kept'],
      shade: `light = u_blend > 0.5 ? texelFetch(u_kept, here, 0).rgb : texelFetch(u_noisy, here, 0).rgb;`,
    }),
  ],
};

export default demo;
