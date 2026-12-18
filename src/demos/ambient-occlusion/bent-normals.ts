import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.25, -0.4],
    distance: 4.4,
    focal: 2.3,
    yaw: 0.3,
    pitch: 0.08,
    yawRange: [-0.9, 0.9],
    pitchRange: [-0.1, 0.6],
  },
  compare: { control: 'bent', off: 0 },
  caption: { control: 'view', value: 1, text: 'The colour is the direction: red is x, green is y, blue is z.' },
  controls: [
    { kind: 'toggle', id: 'bent', label: 'Bent normals', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'Direction'], value: 0 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/alcove"
#include "view"
#include "occlusion"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  vec3 lookup = h.n;
  if (h.hit) {
    vec3 bent;
    float openness = tracedOpenness(h.p, h.n, 8.0, gl_FragCoord.xy, bent);
    // Sky light is read in one direction. The normal says where the surface faces.
    // The bent normal says where the open sky is.
    if (u_bent > 0.5) lookup = bent;
    col = h.s.albedo * sky(lookup) * openness;
  }
  fragColor = u_view > 0.5 && h.hit ? vec4(lookup * 0.5 + 0.5, 0.0) : vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
