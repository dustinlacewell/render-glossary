import { blendPasses, FRAMES_LABEL, type Sight, PARLOUR_CAMERA, showPass, sightPass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

// A small lamp swings from side to side, so every shadow in the room moves. Only light straight
// from the lamp is followed, which keeps the shadows dark and easy to see.
const SIGHT: Sight = {
  scene: 'rayscenes/parlour',
  defines: `
#define LAMP_SWING 1.7
#define LAMP_SIZE 0.14
#define LAMP_GLOW vec3(140.0, 124.0, 102.0)
#define SIGHT_BOUNCES 0`,
};

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'clamp', off: 0 },
  animate: true,
  controls: [
    { kind: 'toggle', id: 'clamp', label: 'Hold history to what the last few frames show', value: true },
    { kind: 'slider', id: 'frames', label: FRAMES_LABEL, min: 8, max: 120, step: 4, value: 64 },
  ],
  passes: [
    sightPass(SIGHT),
    // A long history. The walls and floor have not moved, so every check passes. But the shadows
    // have moved over them, and the old shadows are still in the blend.
    ...blendPasses({ name: 'slow', share: '1.0 / u_frames' }),
    // A short history: noisy, but never far behind.
    ...blendPasses({ name: 'quick', share: '0.2' }),
    // The long history again, held inside the range of the short one around this pixel.
    ...blendPasses({
      name: 'held',
      share: '1.0 / u_frames',
      inputs: ['quick'],
      adjust: `
  vec3 mean = vec3(0.0);
  vec3 square = vec3(0.0);
  float total = 0.0;
  for (int y = -2; y <= 2; y++)
    for (int x = -2; x <= 2; x++) {
      ivec2 at = here + 2 * ivec2(x, y);
      if (!onScreen(at)) continue;
      float w = alike(g, guideAt(at));
      vec3 near = texelFetch(u_quick, at, 0).rgb;
      mean += w * near;
      square += w * near * near;
      total += w;
    }
  mean /= max(total, 1e-4);
  vec3 spread = sqrt(max(square / max(total, 1e-4) - mean * mean, 0.0));
  old = clamp(old, mean - 1.5 * spread, mean + 1.5 * spread);`,
    }),
    showPass({
      inputs: ['slow', 'held'],
      // The light is shown alone, on plain surfaces. The patterns of the room would hide the shadows.
      coloured: true,
      shade: `light = 0.8 * (u_clamp > 0.5 ? texelFetch(u_held, here, 0).rgb : texelFetch(u_slow, here, 0).rgb);`,
    }),
  ],
};

export default demo;
