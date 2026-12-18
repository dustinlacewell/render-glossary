import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.7, -1.2],
    distance: 7,
    focal: 2.1,
    yaw: 0.12,
    pitch: 0.09,
    yawRange: [-0.8, 0.8],
    pitchRange: [0.03, 0.7],
  },
  compare: { control: 'rough', off: 0 },
  controls: [{ kind: 'slider', id: 'rough', label: 'Roughness', min: 0, max: 0.5, step: 0.01, value: 0.25 }],
  passes: [
    {
      fragment: `
#define FLOOR_ROUGH u_rough
#include "scenes/neon"
#include "view"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    col = shadeDirect(h.p, h.n, h.v, h.s);
    // One ray per frame. Its direction is spread by the roughness. The frames are averaged.
    vec3 rd = sampleReflection(h.v, h.n, h.s.rough, rand2(gl_FragCoord.xy, u_frame));
    col += envBRDFApprox(specularColor(h.s), h.s.rough, max(dot(h.n, h.v), 0.0)) *
           radiance(h.p + h.n * 0.02, rd);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
