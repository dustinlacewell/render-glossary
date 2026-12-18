import { atrousPasses, blendPasses, changePasses, copyPass, type Sight, PARLOUR_CAMERA, showPass, sightPass, variancePass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// The lamp switches between bright and dim every two seconds.
const SIGHT: Sight = { scene: 'rayscenes/parlour', defines: '#define LAMP_LEVEL (fract((sceneTime + 0.25) / 4.0) < 0.5 ? 1.0 : 0.12)' };
const plain = atrousPasses({ name: 'plain', input: 'fixedLit', steps: 5, stop: '1.2' });
const adaptive = atrousPasses({ name: 'adaptive', input: 'quickLit', steps: 5, stop: '1.2' });

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'adapt', off: 0 },
  caption: { control: 'view', value: 1, text: 'White: the light here has changed since the last frame, so the history is dropped.' },
  animate: true,
  controls: [
    { kind: 'toggle', id: 'adapt', label: 'Drop history where the light changed', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'Where the light changed'], value: 0 },
  ],
  passes: [
    sightPass(SIGHT),
    ...changePasses(SIGHT),
    // SVGF: every pixel keeps a long history, whatever happens to the light.
    ...blendPasses({ name: 'fixed', share: '0.03' }),
    variancePass('fixed'),
    ...plain.passes,
    // A-SVGF: the same, but a pixel whose light changed gives the new frame a large share.
    ...blendPasses({
      name: 'quick',
      share: '0.03',
      inputs: ['change'],
      adjust: `
  float changed = saturate(2.5 * texelFetch(u_change, here, 0).r);
  share = max(share, changed);
  age = mix(age, 1.0, changed);`,
    }),
    variancePass('quick'),
    ...adaptive.passes,
    copyPass('noisy', 'noisyPast'),
    showPass({
      inputs: ['change', plain.output, adaptive.output],
      shade: `
  light = u_adapt > 0.5 ? texelFetch(u_${adaptive.output}, here, 0).rgb : texelFetch(u_${plain.output}, here, 0).rgb;
  if (u_view > 0.5) {
    fragColor = vec4(mix(0.3 * tonemap(light * g.tint), vec3(1.0), saturate(2.5 * texelFetch(u_change, here, 0).r)), 0.0);
    return;
  }`,
    }),
  ],
};

export default demo;
