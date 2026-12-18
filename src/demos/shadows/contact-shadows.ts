import { GBUFFER, gbufferPass } from '../../demokit/gbuffer.ts';
import { lightViewFunction, shadowPass, type ShadowMapOptions, shadowPrelude, sunMap } from '../../demokit/shadowMap.ts';
import type { DemoSpec } from '../types.ts';

const shadow: ShadowMapOptions = {
  scene: 'scenes/pebbles',
  controls: [],
  lightView: sunMap('vec3(0.0)', 5),
  lit: '',
};

const demo: DemoSpec = {
  camera: {
    target: [-0.2, 0.05, 0.3],
    distance: 2.6,
    focal: 2.2,
    yaw: -0.6,
    pitch: 0.5,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Contact shadows', value: true },
    { kind: 'slider', id: 'reach', label: 'Ray length', min: 0.02, max: 0.5, step: 0.01, value: 0.2 },
  ],
  passes: [
    shadowPass(shadow),
    gbufferPass('scenes/pebbles'),
    {
      inputs: [...GBUFFER, 'shadow'],
      fragment: `${shadowPrelude(shadow)}
#include "gbuffer"
#include "shadowmap"
${lightViewFunction(shadow)}
// A short march toward the sun through the depth buffer. It finds the small things that sit on the ground,
// which the shadow map is too coarse to hold.
float contactShadow(GPixel g, float reach, float jitter) {
  const int STEPS = 20;
  for (int i = 0; i < STEPS; i++) {
    vec3 at = g.p + g.n * 0.004 + SUN_DIR * reach * (float(i) + jitter) / float(STEPS);
    vec3 screen = camProject(at);
    if (screen.x < 0.0 || screen.x > 1.0 || screen.y < 0.0 || screen.y > 1.0) break;
    float invZ = texelFetch(u_gcolor, ivec2(screen.xy * u_res), 0).a;
    float behind = screen.z - 1.0 / max(invZ, 1e-6);
    // The ray is behind something, and that something is thin enough to be a small object.
    if (behind > 0.003 && behind < 0.12) return 0.0;
  }
  return 1.0;
}

void main() {
  GPixel g = readGBuffer(gl_FragCoord.xy);
  vec3 col = g.color;
  if (g.hit) {
    // The shadow map alone: 96 texels over 10 metres. A pebble is smaller than one texel.
    float lit = shadowPCF(0, g.p + g.n * 0.16, 0.2, 96.0, 1);
    if (u_on > 0.5) lit = min(lit, contactShadow(g, u_reach, hash12(gl_FragCoord.xy + u_frame)));
    col = g.diffuse / PI * SUN_COL * max(dot(g.n, SUN_DIR), 0.0) * lit + g.diffuse * ambientLight(g.n);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
