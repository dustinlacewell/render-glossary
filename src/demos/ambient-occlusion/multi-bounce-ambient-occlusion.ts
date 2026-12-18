import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.1, 0.5, 0.0],
    distance: 4.8,
    focal: 2.3,
    yaw: -0.5,
    pitch: 0.34,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.1, 1.2],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Multi-bounce', value: true },
    { kind: 'slider', id: 'albedo', label: 'Surface brightness', min: 0.1, max: 0.95, step: 0.01, value: 0.85 },
  ],
  passes: [
    {
      fragment: `
#define CLUTTER_ALBEDO u_albedo
#include "scenes/clutter"
#include "view"
#include "occlusion"
// Light that reaches a crease bounces around inside it. On a bright surface a lot of it comes back out,
// so the crease is lighter than plain occlusion says. This curve is fitted to that.
vec3 multiBounce(float openness, vec3 albedo) {
  vec3 a = 2.0404 * albedo - 0.3324;
  vec3 b = -4.7951 * albedo + 0.6417;
  vec3 c = 2.7552 * albedo + 0.6903;
  return max(vec3(openness), ((openness * a + b) * openness + c) * openness);
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    float openness = tracedOpenness(h.p, h.n, 2.5, gl_FragCoord.xy);
    vec3 skyShare = u_on > 0.5 ? multiBounce(openness, h.s.albedo) : vec3(openness);
    col = shadeSun(h.p, h.n, h.v, h.s) + shadeAmbient(h.n, h.s) * skyShare;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
