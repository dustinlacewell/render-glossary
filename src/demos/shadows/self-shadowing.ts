import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.25, 0],
    distance: 3.5,
    focal: 2.3,
    yaw: -0.35,
    pitch: 0.25,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.3],
  },
  compare: { control: 'on', off: 0 },
  controls: [{ kind: 'toggle', id: 'on', label: 'Self-shadowing', value: true }],
  passes: [
    {
      fragment: `
#include "scenes/rings"
#include "view"
#include "shadowrays"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    float lit = rayShadow(h.p, h.n, SUN_DIR);
    // Without self-shadowing, an object shadows the ground but never itself.
    if (u_on < 0.5 && h.id == 1) lit = 1.0;
    col = shadeLit(h.n, h.v, h.s, lit);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
