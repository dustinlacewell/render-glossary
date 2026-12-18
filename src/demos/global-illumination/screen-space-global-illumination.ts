import { gbufferPass, hizPass, SSR_INPUTS } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [-0.2, 0.5, 0],
    distance: 6,
    focal: 2.2,
    yaw: 0.5,
    pitch: 0.3,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.2],
  },
  compare: { control: 'gi', off: 0 },
  controls: [{ kind: 'toggle', id: 'gi', label: 'Screen-space GI', value: true }],
  passes: [
    gbufferPass('scenes/corner'),
    hizPass(),
    {
      inputs: SSR_INPUTS,
      fragment: `
#include "scenes/corner"
#include "ssr"
#include "occlusion"
const int RAYS = 4;

void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  if (g.hit && u_gi > 0.5) {
    // Rays leave the pixel in random directions and march through the depth buffer.
    // A ray that lands on a lit pixel brings that pixel's colour back.
    // A ray that leaves the screen brings nothing: what the camera cannot see sends no light.
    vec3 bounce = vec3(0.0);
    for (int i = 0; i < RAYS; i++) {
      vec2 xi = rand2(gl_FragCoord.xy, u_frame, i, RAYS);
      vec4 hit = ssrTrace(u_hiz, g.p + g.n * 0.03, cosineDirection(g.n, xi), 5.0);
      bounce += texture(u_gcolor, hit.xy).rgb * hit.z;
    }
    col += g.diffuse * bounce / float(RAYS);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
