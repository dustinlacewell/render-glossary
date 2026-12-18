import { PARLOUR, PARLOUR_CAMERA, showPass, sightPass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'filter', off: 0 },
  // One frame, cleaned with no help from other frames.
  single: true,
  controls: [
    { kind: 'choice', id: 'filter', label: 'Each pixel takes light from', options: ['Itself only', 'All pixels around it', 'Pixels around it on the same surface'], value: 2 },
    { kind: 'slider', id: 'radius', label: 'How far it looks, in pixels', min: 2, max: 12, step: 1, value: 8 },
  ],
  passes: [
    sightPass(PARLOUR),
    showPass({
      inputs: ['noisy'],
      shade: `
  light = texelFetch(u_noisy, here, 0).rgb;
  if (u_filter > 0.5) {
    int radius = int(u_radius);
    vec3 sum = vec3(0.0);
    float total = 0.0;
    for (int y = -12; y <= 12; y++)
      for (int x = -12; x <= 12; x++) {
        if (abs(x) > radius || abs(y) > radius) continue;
        ivec2 at = here + ivec2(x, y);
        if (!onScreen(at)) continue;
        // Near pixels count for more than far ones.
        float w = exp(-float(x * x + y * y) / (0.5 * u_radius * u_radius));
        // The plain blur takes light from any surface. That drags light across every edge.
        if (u_filter > 1.5) w *= alike(g, guideAt(at));
        sum += w * texelFetch(u_noisy, at, 0).rgb;
        total += w;
      }
    light = sum / total;
  }`,
    }),
  ],
};

export default demo;
