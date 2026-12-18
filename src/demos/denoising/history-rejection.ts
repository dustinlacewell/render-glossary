import { blendPasses, colourPass, PARLOUR, PARLOUR_CAMERA, showPass, sightPass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'check', off: 0 },
  animate: true,
  controls: [{ kind: 'toggle', id: 'check', label: 'Check history before use', value: true }],
  passes: [
    sightPass(PARLOUR),
    colourPass(),
    // Both follow each surface to where it was. One takes whatever it finds there.
    ...blendPasses({ name: 'trusted', input: 'colour', share: '0.04', checked: 'false' }),
    // The other asks first: was that the same object, at the same depth, facing the same way?
    ...blendPasses({ name: 'tested', input: 'colour', share: '0.04' }),
    showPass({
      inputs: ['trusted', 'tested'],
      coloured: true,
      shade: `light = u_check > 0.5 ? texelFetch(u_tested, here, 0).rgb : texelFetch(u_trusted, here, 0).rgb;`,
    }),
  ],
};

export default demo;
