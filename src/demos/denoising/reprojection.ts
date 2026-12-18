import { blendPasses, colourPass, PARLOUR, PARLOUR_CAMERA, showPass, sightPass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  // The camera swings from side to side, so every pixel shows a new point in each frame.
  camera: { ...PARLOUR_CAMERA, yaw: 0, sway: 0.3 },
  compare: { control: 'follow', off: 0 },
  caption: { control: 'view', value: 1, text: 'The colour is the way each surface moved on the screen since the last frame. Grey is no move.' },
  controls: [
    { kind: 'toggle', id: 'follow', label: 'Reprojection', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'Motion of each pixel'], value: 0 },
  ],
  passes: [
    sightPass(PARLOUR),
    colourPass(),
    // History read from the same pixel, as if nothing had moved.
    ...blendPasses({ name: 'fixed', input: 'colour', share: '0.06', follow: 'false', checked: 'false' }),
    // History read from where the surface was.
    ...blendPasses({ name: 'followed', input: 'colour', share: '0.06' }),
    showPass({
      inputs: ['fixed', 'followed'],
      coloured: true,
      shade: `
  light = u_follow > 0.5 ? texelFetch(u_followed, here, 0).rgb : texelFetch(u_fixed, here, 0).rgb;
  if (u_view > 0.5) {
    vec2 moved = gl_FragCoord.xy - texelFetch(u_guideWas, here, 0).xy;
    fragColor = vec4(0.5 + 0.5 * clamp(vec3(moved.x, moved.y, -moved.x) / 3.0, -1.0, 1.0), 0.0);
    return;
  }`,
    }),
  ],
};

export default demo;
