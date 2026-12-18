import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.3, 0],
    distance: 3.0,
    focal: 2.2,
    yaw: -0.5,
    pitch: 0.1,
    yawRange: [-1.1, 1.1],
    pitchRange: [-0.2, 0.6],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Micro-shadowing', value: true },
    { kind: 'slider', id: 'sun', label: 'Sun angle to the wall', min: 0.05, max: 1, step: 0.01, value: 0.25 },
  ],
  passes: [
    {
      fragment: `
#define SUN_DIR normalize(vec3(0.8, 0.45, u_sun))
#include "scenes/wall"
#include "view"
#include "brick"
// The occlusion map says how wide a cone of sky a texel sees. A sun outside that cone is blocked.
float microShadow(float occlusion, vec3 n, vec3 toSun) {
  float cone = 2.0 * occlusion * occlusion;
  return saturate(abs(dot(n, toSun)) + cone - 1.0);
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    Surface s = h.s;
    vec3 n = h.n;
    float occlusion = 1.0;
    if (h.id == 1) {
      Brick b = brickAt(h.p);
      s.albedo = b.albedo;
      n = b.normal;
      occlusion = b.occlusion;
    }
    vec3 sun = shadeSun(h.p, n, h.v, s);
    // The wall is flat, so its shadow map has no joints in it. The occlusion map stands in for them.
    if (u_on > 0.5) sun *= microShadow(occlusion, n, SUN_DIR);
    col = sun + shadeAmbient(n, s) * occlusion;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
