import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.2, 0.3, 0.1],
    distance: 5.2,
    focal: 2.2,
    yaw: 0.15,
    pitch: 0.95,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.2, 1.4],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Shadow', options: ['Plain ray', 'Distance field'], value: 1 },
    { kind: 'slider', id: 'sharp', label: 'Sharpness', min: 2, max: 40, step: 1, value: 7 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/yard"
#include "view"
#include "shadowrays"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    // The distance field knows how near the ray came to each thing it passed. A near miss is a soft edge.
    float lit = u_method > 0.5
      ? fieldShadow(h.p + h.n * 0.02, SUN_DIR, u_sharp)
      : rayShadow(h.p, h.n, SUN_DIR);
    col = shadeLit(h.n, h.v, h.s, lit);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
