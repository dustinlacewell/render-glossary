import { blendPasses, PARLOUR, PARLOUR_CAMERA, showPass, sightPass, unsureView, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'view', off: 0 },
  caption: { control: 'view', value: 1, text: 'Blue: the frames agree. Red: the frames differ a lot, so the light here is unsure.' },
  animate: true,
  controls: [{ kind: 'choice', id: 'view', label: 'View', options: ['The blended light', 'How much the frames differ'], value: 1 }],
  passes: [
    sightPass(PARLOUR),
    // The blend keeps two numbers for each pixel: the mean brightness and the mean of its square.
    // The gap between them is the variance.
    ...blendPasses({ name: 'kept', share: '0.06' }),
    variancePass('kept'),
    showPass({
      inputs: ['keptLit'],
      helpers: unsureView('keptLit'),
      shade: `
  vec4 kept = texelFetch(u_keptLit, here, 0);
  light = kept.rgb;
  if (u_view > 0.5) {
    fragColor = vec4(heat(unsureAt(here)), 0.0);
    return;
  }`,
    }),
  ],
};

export default demo;
