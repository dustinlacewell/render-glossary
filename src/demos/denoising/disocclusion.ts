import { atrousPasses, blendPasses, type Sight, PARLOUR_CAMERA, showPass, sightPass, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// A faster ball uncovers more floor in each frame.
const SIGHT: Sight = { scene: 'rayscenes/parlour', defines: '#define MOVER_SPEED 1.7' };
const filter = atrousPasses({ name: 'clean', input: 'keptLit', steps: 5, stop: '1.2' });

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'fill', off: 0 },
  caption: { control: 'view', value: 1, text: 'Red: this pixel has no history. It was hidden a moment ago. Blue: many frames of history.' },
  animate: true,
  controls: [
    { kind: 'toggle', id: 'fill', label: 'Fill new pixels from their neighbours', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'Frames of history in each pixel'], value: 0 },
  ],
  passes: [
    sightPass(SIGHT),
    ...blendPasses({ name: 'kept', share: '0.04' }),
    variancePass('kept'),
    ...filter.passes,
    showPass({
      inputs: ['kept', filter.output],
      shade: `
  vec4 kept = texelFetch(u_kept, here, 0);
  light = u_fill > 0.5 ? texelFetch(u_${filter.output}, here, 0).rgb : kept.rgb;
  if (u_view > 0.5) {
    fragColor = vec4(mix(tonemap(light * g.tint), heat(1.0 - saturate(kept.a / 24.0)), 0.8), 0.0);
    return;
  }`,
    }),
  ],
};

export default demo;
