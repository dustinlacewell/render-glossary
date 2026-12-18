import { atrousPasses, blendPasses, type Sight, PARLOUR_CAMERA, showPass, sightPass, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// The still ball is a mirror here. A hand-tuned denoiser knows the mirror's own surface, not
// the things seen in it, so it cannot tell where the picture in the mirror has edges.
const SIGHT: Sight = { scene: 'rayscenes/parlour', defines: '#define PARLOUR_MIRROR' };
const filter = atrousPasses({ name: 'clean', input: 'keptLit', steps: 5, stop: '1.2' });

const demo: DemoSpec = {
  camera: { ...PARLOUR_CAMERA, target: [0.9, 0.8, -0.3], distance: 4.3, yaw: 0.05 },
  compare: { control: 'show', off: 0 },
  animate: true,
  controls: [{ kind: 'choice', id: 'show', label: 'Show', options: ['A hand-tuned denoiser, 1 ray', 'The target: 12 rays, blended'], value: 1 }],
  passes: [
    sightPass(SIGHT),
    ...blendPasses({ name: 'kept', share: '0.06' }),
    variancePass('kept'),
    ...filter.passes,
    // The picture a learned denoiser is trained to reach. A page cannot run that network, so the
    // target is drawn with many more rays.
    sightPass(SIGHT, { rays: 12, lightOnly: 'many' }),
    ...blendPasses({ name: 'target', input: 'many', share: '0.04' }),
    showPass({
      inputs: [filter.output, 'target'],
      shade: `light = u_show > 0.5 ? texelFetch(u_target, here, 0).rgb : texelFetch(u_${filter.output}, here, 0).rgb;`,
    }),
  ],
};

export default demo;
