import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.2, 0],
    distance: 2.4,
    focal: 2.2,
    yaw: 0.45,
    pitch: 0.12,
    yawRange: [-1.1, 1.1],
    pitchRange: [-0.2, 0.6],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Occlusion map', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'The map'], value: 0 },
  ],
  passes: [
    {
      fragment: `
// A high, soft light: most of what reaches the wall is sky light, which is what the map darkens.
#define SUN_DIR normalize(vec3(0.3, 0.8, 0.5))
#include "scenes/wall"
#include "view"
#include "brick"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  float occlusion = 1.0;
  if (h.hit) {
    Surface s = h.s;
    vec3 n = h.n;
    if (h.id == 1) {
      Brick b = brickAt(h.p);
      s.albedo = b.albedo;
      n = b.normal;
      if (u_on > 0.5) occlusion = b.occlusion;
    }
    col = shadeSun(h.p, n, h.v, s) * 0.35 + shadeAmbient(n, s) * 2.2 * occlusion;
  }
  fragColor = u_view > 0.5 ? vec4(vec3(occlusion), 0.0) : vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
