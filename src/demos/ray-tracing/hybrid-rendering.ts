import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.8, 0],
    distance: 6.5,
    focal: 2.2,
    yaw: 0.4,
    pitch: 0.25,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.08, 1.2],
  },
  compare: { control: 'show', off: 0 },
  controls: [{ kind: 'choice', id: 'show', label: 'Show', options: ['The rasterised part', 'The ray-traced part', 'Both together'], value: 2 }],
  passes: [
    gbufferPass('scenes/chrome'),
    {
      inputs: GBUFFER,
      fragment: `
#include "scenes/chrome"
#include "gbuffer"
#include "occlusion"

void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  if (g.hit) {
    // Rasterised: which surface each pixel shows, its colour, and plain light from the sun and the sky.
    vec3 sun = g.diffuse * SUN_COL * max(dot(g.n, SUN_DIR), 0.0) / PI;
    vec3 fill = g.diffuse * ambientLight(g.n);
    // Ray traced: the three things a rasteriser cannot see from the camera. Is the sun hidden?
    // Is the sky hidden? What does a mirror show?
    float lit = dot(g.n, SUN_DIR) > 0.0 ? sunShadow(g.p + g.n * 0.01) : 0.0;
    float open = tracedOpenness(g.p, g.n, 1.5, gl_FragCoord.xy);
    vec3 mirrored = radiance(g.p + g.n * 0.02, reflect(-g.v, g.n)) *
                    envBRDFApprox(g.f0, g.rough, max(dot(g.n, g.v), 0.0)) * reflectionFade(g.rough);
    col = u_show < 0.5 ? sun + fill : u_show < 1.5 ? vec3(0.35 * lit * open) + mirrored : sun * lit + fill * open + mirrored;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
