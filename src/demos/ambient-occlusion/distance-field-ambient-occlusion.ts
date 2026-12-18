import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.3, 0.6, 0.2],
    distance: 5.0,
    focal: 2.2,
    yaw: 1.0,
    pitch: 0.5,
    yawRange: [0.1, 1.3],
    pitchRange: [0.15, 1.1],
  },
  compare: { control: 'on', off: 0 },
  caption: { control: 'view', value: 2, text: 'Each band is 10 cm further from the nearest surface.' },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Distance field AO', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'Occlusion only', 'Distance field'], value: 0 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/stairs"
#include "view"
#include "occlusion"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  float openness = 1.0;
  if (h.hit) {
    if (u_on > 0.5) openness = fieldOpenness(h.p, h.n);
    col = shadeOccluded(h.p, h.n, h.v, h.s, openness);
    if (u_view > 1.5) {
      // The field itself, read a little way off each surface: how far away is everything else?
      float away = map(h.p + h.n * 0.35).x;
      float band = 0.5 + 0.5 * cos(away * 62.8);
      fragColor = vec4(mix(vec3(0.1, 0.25, 0.5), vec3(0.95, 0.85, 0.6), saturate(away / 0.35)) * (0.75 + 0.25 * band), 0.0);
      return;
    }
  }
  fragColor = u_view > 0.5 ? vec4(vec3(openness), 0.0) : vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
