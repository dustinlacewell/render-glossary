import { gbufferPass, hizPass, SSR_INPUTS } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.6, -1],
    distance: 6.5,
    focal: 2.2,
    yaw: -0.15,
    pitch: 0.14,
    yawRange: [-0.9, 0.9],
    pitchRange: [0.05, 0.8],
  },
  compare: { control: 'stochastic', off: 0 },
  averageWhile: 'accum',
  controls: [
    { kind: 'toggle', id: 'stochastic', label: 'Stochastic rays', value: true },
    { kind: 'slider', id: 'rough', label: 'Ground roughness', min: 0.02, max: 0.4, step: 0.01, value: 0.25 },
    { kind: 'toggle', id: 'accum', label: 'Average frames', value: true },
  ],
  passes: [
    gbufferPass('scenes/lanterns', '#define FLOOR_ROUGH u_rough'),
    hizPass(),
    {
      inputs: SSR_INPUTS,
      fragment: `
#include "scenes/lanterns"
#include "ssr"
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  if (g.hit) {
    // Plain SSR fires the mirror ray. Stochastic SSR aims at random inside the reflection lobe.
    vec3 r = u_stochastic > 0.5
      ? sampleReflection(g.v, g.n, g.rough, rand2(gl_FragCoord.xy, u_frame))
      : reflect(-g.v, g.n);
    vec4 hit = ssrTrace(u_hiz, g.p + g.n * 0.03, r, 12.0);
    col += envBRDFApprox(g.f0, g.rough, max(dot(g.n, g.v), 0.0)) *
           mix(sky(r), texture(u_gcolor, hit.xy).rgb, hit.z);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
