import { atrousPasses, blendPasses, PARLOUR, PARLOUR_CAMERA, showPass, sightPass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// The typical length of the rays from a pixel, in metres. The blend keeps the mean of 1 / length,
// so short rays count for most.
const REACH = '(1.0 / texelFetch(u_keptFace, here, 0).w)';
// One filter with the same reach in every pixel.
const even = atrousPasses({ name: 'even', input: 'kept', steps: 5, stop: '0.0' });
// The same filter, with a reach that follows the ray length: where rays stop short, something is
// close by, and the light changes over a short distance. So the filter stays small there.
const fitted = atrousPasses({ name: 'fitted', input: 'kept', steps: 5, stop: '0.0', scale: `clamp(${REACH} / 1.2, 0.1, 1.0)`, inputs: ['keptFace'] });

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'fit', off: 0 },
  caption: { control: 'view', value: 1, text: 'Red: rays from here stop short, so something is near. Blue: rays from here go far.' },
  animate: true,
  controls: [
    { kind: 'toggle', id: 'fit', label: 'Blur width follows ray length', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'How far the rays go'], value: 0 },
  ],
  passes: [
    sightPass(PARLOUR),
    ...blendPasses({ name: 'kept', share: '0.05' }),
    ...even.passes,
    ...fitted.passes,
    showPass({
      inputs: ['keptFace', even.output, fitted.output],
      shade: `
  light = u_fit > 0.5 ? texelFetch(u_${fitted.output}, here, 0).rgb : texelFetch(u_${even.output}, here, 0).rgb;
  if (u_view > 0.5) {
    fragColor = vec4(mix(tonemap(light * g.tint), heat(1.0 - saturate(${REACH} / 1.5)), 0.8), 0.0);
    return;
  }`,
    }),
  ],
};

export default demo;
