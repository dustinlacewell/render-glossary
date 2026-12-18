import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.6, 0.2],
    distance: 8,
    focal: 2.2,
    yaw: 2.5,
    pitch: 0.4,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'query', off: 0 },
  controls: [{ kind: 'toggle', id: 'query', label: 'Ray query in the pixel shader', value: true }],
  passes: [
    gbufferPass('scenes/yard'),
    {
      inputs: GBUFFER,
      fragment: `
#include "scenes/yard"
#include "gbuffer"

void main() {
  // The scene is drawn the usual way, by rasterising triangles. This is its ordinary pixel shader.
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  if (g.hit) {
    vec3 sun = g.diffuse * SUN_COL * max(dot(g.n, SUN_DIR), 0.0) / PI;
    vec3 fill = g.diffuse * ambientLight(g.n);
    col = sun + fill;
    if (u_query > 0.5) {
      // A ray query is one question, asked right here: is the way to the sun clear?
      // No other shader runs. The answer is a yes or a no.
      int id;
      bool clear = trace(g.p + g.n * 0.02, SUN_DIR, id) < 0.0;
      col = (clear ? sun : vec3(0.0)) + fill;
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
