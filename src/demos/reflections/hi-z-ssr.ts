import { gbufferPass, hizPass, SSR_INPUTS } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.6, -1],
    distance: 7.5,
    focal: 2.2,
    yaw: 0.35,
    pitch: 0.3,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.1, 1.1],
  },
  compare: { control: 'method', off: 0 },
  caption: { control: 'view', value: 1, text: 'Blue is few steps. Red is 256 or more.' },
  controls: [
    { kind: 'choice', id: 'method', label: 'March', options: ['Every pixel', 'Hi-Z'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Final', 'Step count'], value: 1 },
  ],
  passes: [
    gbufferPass('scenes/poles'),
    hizPass(),
    {
      inputs: SSR_INPUTS,
      fragment: `
#include "scenes/poles"
#include "ssr"
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  float steps = 0.0;
  if (g.hit) {
    vec3 r = reflect(-g.v, g.n);
    vec3 origin = g.p + g.n * 0.03;
    vec3 weight = reflectionWeight(g);
    if (max(weight.r, max(weight.g, weight.b)) > 0.01) {
      // Both marches test every pixel on the ray. Hi-Z may also jump over empty blocks.
      vec4 hit = u_method > 0.5
        ? ssrHiZ(u_hiz, origin, r, 16.0, HIZ_MAX_LEVEL, 400)
        : ssrHiZ(u_hiz, origin, r, 16.0, 0, 1400);
      steps = hit.w;
      col += weight * mix(sky(r), texture(u_gcolor, hit.xy).rgb, hit.z * edgeFade(hit.xy));
    }
  }
  fragColor = u_view > 0.5 ? vec4(heat(steps / 256.0), 0.0) : vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
