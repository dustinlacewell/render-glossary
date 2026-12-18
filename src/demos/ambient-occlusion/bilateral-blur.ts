import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [-0.4, 0.6, 0.1],
    distance: 3.2,
    focal: 2.2,
    yaw: 0.7,
    pitch: 0.4,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.15, 1.2],
  },
  compare: { control: 'filter', off: 0 },
  controls: [
    { kind: 'choice', id: 'filter', label: 'Filter', options: ['No filter', 'Plain blur', 'Bilateral blur'], value: 2 },
  ],
  passes: [
    gbufferPass('scenes/clutter'),
    {
      // Occlusion with very few samples and a noise pattern that repeats every four pixels, as real SSAO does.
      target: 'raw',
      inputs: GBUFFER,
      fragment: `
#include "ssao"
void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  float openness = 1.0;
  if (g.hit) openness = pointOpenness(g, 0.9, true, hash22(mod(gl_FragCoord.xy, 4.0)));
  fragColor = vec4(openness);
}`,
    },
    {
      inputs: [...GBUFFER, 'raw'],
      fragment: `
#include "ssao"
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  GPixel g = readGBuffer(gl_FragCoord.xy);
  float depth = 1.0 / max(g.invZ, 1e-6);
  float sum = 0.0;
  float total = 0.0;
  for (int y = -4; y <= 4; y++) {
    for (int x = -4; x <= 4; x++) {
      ivec2 at = clamp(here + ivec2(x, y), ivec2(0), ivec2(u_res) - 1);
      float weight = u_filter < 0.5 ? float(x == 0 && y == 0) : 1.0;
      if (u_filter > 1.5) {
        // Bilateral: a neighbour counts only if it lies on the same surface, by depth and by normal.
        float otherDepth = 1.0 / max(texelFetch(u_gcolor, at, 0).a, 1e-6);
        vec3 otherNormal = texelFetch(u_gnormal, at, 0).xyz;
        weight *= exp(-abs(otherDepth - depth) * 12.0) * pow(max(dot(otherNormal, g.n), 0.0), 16.0);
      }
      sum += texelFetch(u_raw, at, 0).r * weight;
      total += weight;
    }
  }
  fragColor = vec4(vec3(g.hit ? sum / max(total, 1e-4) : 1.0), 0.0);
}`,
    },
  ],
};

export default demo;
