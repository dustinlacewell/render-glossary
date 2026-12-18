import { atrousPasses, PARLOUR, PARLOUR_CAMERA, showPass, sightPass } from '../../demokit/denoise.ts';
import type { DemoSpec } from '../types.ts';

const STEPS = 5;
const filter = atrousPasses({ name: 'step', input: 'noisy', steps: STEPS, stop: '0.0', keepEach: true });
const results = Array.from({ length: STEPS }, (_, step) => `step${step}`);

const demo: DemoSpec = {
  camera: PARLOUR_CAMERA,
  compare: { control: 'steps', off: 0 },
  caption: { control: 'view', value: 1, text: 'The pixels one pixel reads. Each colour is one step: 25 pixels, twice as far apart as in the step before.' },
  single: true,
  controls: [
    { kind: 'slider', id: 'steps', label: 'Filter steps', min: 0, max: STEPS, step: 1, value: 4 },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'Pixels that are read'], value: 0 },
  ],
  passes: [
    sightPass(PARLOUR),
    ...filter.passes,
    showPass({
      inputs: ['noisy', ...results],
      helpers: `
vec3 afterSteps(ivec2 here, int steps) {
  if (steps <= 0) return texelFetch(u_noisy, here, 0).rgb;
  ${results.map((name, step) => `if (steps == ${step + 1}) return texelFetch(u_${name}, here, 0).rgb;`).join('\n  ')}
  return vec3(0.0);
}

// The step whose pattern holds this pixel, or -1. The pattern is drawn around the middle of the picture.
int readByStep(ivec2 here, int steps) {
  ivec2 off = here - ivec2(u_res * 0.5);
  for (int step = 0; step < steps; step++) {
    int stride = 6 << step;
    ivec2 nearest = ivec2(round(vec2(off) / float(stride)));
    if (all(lessThanEqual(abs(nearest), ivec2(2))) && all(lessThanEqual(abs(off - nearest * stride), ivec2(1)))) return step;
  }
  return -1;
}`,
      shade: `
  int steps = int(u_steps + 0.5);
  light = afterSteps(here, steps);
  if (u_view > 0.5) {
    // Drawn six times life size, so that single pixels show.
    int step = readByStep(here, ${STEPS});
    fragColor = vec4(step < 0 ? 0.25 * tonemap(light * g.tint) : heat(float(step) / ${STEPS - 1}.0), 0.0);
    return;
  }`,
    }),
  ],
};

export default demo;
