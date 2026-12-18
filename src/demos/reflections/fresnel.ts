import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.9, -4],
    distance: 8,
    focal: 2,
    yaw: 0.2,
    pitch: 0.1,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.02, 1.2],
  },
  compare: { control: 'fresnel', off: 0 },
  controls: [
    { kind: 'toggle', id: 'fresnel', label: 'Fresnel', value: true },
    { kind: 'slider', id: 'f0', label: 'Head-on reflectance', min: 0.02, max: 0.5, step: 0.01, value: 0.04 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Shaded', 'Reflectance only'], value: 0 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/lake"
#include "view"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  bool reflectanceView = u_view > 0.5;
  vec3 col = reflectanceView ? vec3(0.0) : sky(-h.v);
  if (h.hit) {
    vec3 f0 = mix(vec3(u_f0), h.s.albedo, h.s.metal);
    vec3 reflectance = u_fresnel > 0.5 ? fresnelSchlick(dot(h.n, h.v), f0) : f0;
    vec3 mirrored = radiance(h.p + h.n * 0.02, reflect(-h.v, h.n));
    col = reflectanceView
      ? reflectance
      : shadeDirect(h.p, h.n, h.v, h.s) + reflectance * reflectionFade(h.s.rough) * mirrored;
  }
  fragColor = reflectanceView ? vec4(pow(col, vec3(1.0 / 2.2)), 0.0) : vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
