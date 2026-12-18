import { gbufferPass, hizPass, SSR_INPUTS } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.3, 0.4],
    distance: 6.5,
    focal: 2.2,
    yaw: 0.3,
    pitch: 0.55,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.1, 1.2],
  },
  compare: { control: 'on', off: 0 },
  caption: { control: 'view', value: 1, text: 'Green is a hit. Red is a ray that found nothing on screen.' },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Screen-space reflections', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Final', 'Hit mask'], value: 0 },
  ],
  passes: [
    gbufferPass('scenes/towers'),
    hizPass(),
    {
      inputs: SSR_INPUTS,
      fragment: `
#include "scenes/towers"
#include "ssr"
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  vec3 mask = vec3(0.15);
  if (g.hit) {
    vec3 r = reflect(-g.v, g.n);
    vec4 hit = ssrTrace(u_hiz, g.p + g.n * 0.03, r, 14.0);
    float found = hit.z * edgeFade(hit.xy);
    vec3 weight = reflectionWeight(g);
    vec3 reflection = weight * mix(sky(r), texture(u_gcolor, hit.xy).rgb, found);
    if (max(weight.r, max(weight.g, weight.b)) > 0.01) mask = mix(vec3(0.75, 0.1, 0.1), vec3(0.1, 0.7, 0.2), found);
    if (u_on > 0.5) col += reflection;
  }
  fragColor = u_view > 0.5 ? vec4(mask, 0.0) : vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
