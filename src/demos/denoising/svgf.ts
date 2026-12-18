import { atrousPasses, blendPasses, PARLOUR, PARLOUR_CAMERA, showPass, sightPass, unsureView, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// The same filter twice. One blurs every pixel as far as it can. One blurs only as far as the
// light in that pixel is unsure.
const blind = atrousPasses({ name: 'blind', input: 'keptLit', steps: 5, stop: '0.0' });
const guided = atrousPasses({ name: 'guided', input: 'keptLit', steps: 5, stop: '1.2' });

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'guided', off: 0 },
  caption: { control: 'view', value: 1, text: 'Blue is light that has settled. Red is light that is still unsure, so the filter may blur it far.' },
  animate: true,
  controls: [
    { kind: 'toggle', id: 'guided', label: 'Variance guides the filter', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'How unsure each pixel is'], value: 0 },
  ],
  passes: [
    sightPass(PARLOUR),
    ...blendPasses({ name: 'kept', share: '0.06' }),
    variancePass('kept'),
    ...blind.passes,
    ...guided.passes,
    showPass({
      inputs: ['keptLit', blind.output, guided.output],
      helpers: unsureView('keptLit'),
      shade: `
  light = u_guided > 0.5 ? texelFetch(u_${guided.output}, here, 0).rgb : texelFetch(u_${blind.output}, here, 0).rgb;
  if (u_view > 0.5) {
    fragColor = vec4(mix(tonemap(light * g.tint), heat(unsureAt(here)), 0.85), 0.0);
    return;
  }`,
    }),
  ],
};

export default demo;
