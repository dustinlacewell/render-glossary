import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [-0.8, 0.6, 0.4],
    distance: 5.6,
    focal: 2.1,
    yaw: -0.45,
    pitch: 0.4,
    yawRange: [-1.3, 1.3],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'light', off: 0 },
  controls: [{ kind: 'slider', id: 'light', label: 'Light size', min: 0, max: 0.15, step: 0.005, value: 0.07 }],
  passes: [
    {
      fragment: `
#include "scenes/fence"
#include "view"
#include "shadowrays"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    // A light with no size is either seen or hidden. A light with a size can be partly hidden.
    float lit = areaShadow(h.p, h.n, SUN_DIR, u_light, rand2(gl_FragCoord.xy, u_frame));
    col = shadeLit(h.n, h.v, h.s, lit);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
