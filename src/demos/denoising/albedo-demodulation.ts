import { atrousPasses, blendPasses, colourPass, PARLOUR, PARLOUR_CAMERA, showPass, sightPass, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// The same denoiser twice. One cleans the finished colour. One cleans the light alone.
const whole = atrousPasses({ name: 'whole', input: 'wholeKeptLit', steps: 5, stop: '4.0' });
const apart = atrousPasses({ name: 'apart', input: 'apartKeptLit', steps: 5, stop: '4.0' });

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'split', off: 0 },
  animate: true,
  controls: [
    { kind: 'toggle', id: 'split', label: 'Albedo demodulation', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'The light alone', 'The surface colour alone'], value: 0 },
  ],
  passes: [
    sightPass(PARLOUR),
    colourPass(),
    ...blendPasses({ name: 'wholeKept', input: 'colour', share: '0.06' }),
    variancePass('wholeKept'),
    ...whole.passes,
    ...blendPasses({ name: 'apartKept', share: '0.06' }),
    variancePass('apartKept'),
    ...apart.passes,
    showPass({
      inputs: [whole.output, apart.output],
      coloured: true,
      shade: `
  vec3 cleanLight = texelFetch(u_${apart.output}, here, 0).rgb;
  // Put the colour back only after the light is clean. The colour is exact and needs no filter.
  light = u_split > 0.5 ? cleanLight * g.tint : texelFetch(u_${whole.output}, here, 0).rgb;
  if (u_view > 1.5) light = g.tint * 0.9;
  else if (u_view > 0.5) light = cleanLight;`,
    }),
  ],
};

export default demo;
