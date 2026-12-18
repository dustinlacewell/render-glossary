import { gbufferPass, hizPass, SSR_INPUTS } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.3, 0.2, 0.8],
    distance: 6,
    focal: 2,
    yaw: -0.45,
    pitch: 0.62,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.1, 1.2],
  },
  compare: { control: 'fallback', off: 0 },
  caption: { control: 'view', value: 1, text: 'Green is a screen-space hit. Orange is the fallback.' },
  controls: [
    { kind: 'choice', id: 'fallback', label: 'Fallback', options: ['No fallback', 'Sky colour', 'Ray traced'], value: 2 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Final', 'Source'], value: 0 },
  ],
  passes: [
    gbufferPass('scenes/towers'),
    hizPass(),
    {
      inputs: SSR_INPUTS,
      fragment: `
#include "scenes/towers"
#include "ssr"
vec3 fallback(vec3 p, vec3 r) {
  if (u_fallback < 0.5) return vec3(0.0);
  if (u_fallback < 1.5) return sky(r);
  return radiance(p, r);
}

void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  vec3 source = vec3(0.15);
  if (g.hit) {
    vec3 weight = reflectionWeight(g);
    if (max(weight.r, max(weight.g, weight.b)) > 0.01) {
      vec3 r = reflect(-g.v, g.n);
      vec3 origin = g.p + g.n * 0.03;
      vec4 hit = ssrTrace(u_hiz, origin, r, 14.0);
      float found = hit.z * edgeFade(hit.xy);
      vec3 reflection = found > 0.0 ? texture(u_gcolor, hit.xy).rgb : vec3(0.0);
      if (found < 1.0) reflection = mix(fallback(origin, r), reflection, found);
      col += weight * reflection;
      source = mix(vec3(0.9, 0.5, 0.1), vec3(0.1, 0.7, 0.2), found);
    }
  }
  fragColor = u_view > 0.5 ? vec4(source, 0.0) : vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
