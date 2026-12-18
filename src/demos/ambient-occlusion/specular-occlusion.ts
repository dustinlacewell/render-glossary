import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.6, 0],
    distance: 4.2,
    focal: 2.3,
    yaw: 0.4,
    pitch: 0.8,
    yawRange: [-1.3, 1.3],
    pitchRange: [0.15, 1.2],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Specular occlusion', value: true },
    { kind: 'slider', id: 'rough', label: 'Roughness', min: 0.05, max: 0.8, step: 0.01, value: 0.3 },
  ],
  passes: [
    {
      fragment: `
#define METAL_ROUGH u_rough
#include "scenes/grooves"
#include "view"
#include "occlusion"
// How much of the reflection survives, from the diffuse openness, the view angle and the roughness.
// A rough surface reflects a wide cone, so it is blocked about as much as diffuse light is.
// A smooth one reflects a narrow cone, which is either clear or blocked.
float specularOpenness(float nv, float openness, float rough) {
  return saturate(pow(nv + openness, exp2(-16.0 * rough - 1.0)) - 1.0 + openness);
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    float nv = max(dot(h.n, h.v), 0.0);
    float openness = tracedOpenness(h.p, h.n, 1.5, gl_FragCoord.xy);
    // The reflection is read from the sky alone, as a probe would give it. It knows nothing of the slots.
    vec3 reflection = envBRDFApprox(specularColor(h.s), h.s.rough, nv) * sky(reflect(-h.v, h.n));
    if (u_on > 0.5) reflection *= specularOpenness(nv, openness, h.s.rough);
    col = shadeSun(h.p, h.n, h.v, h.s) + shadeAmbient(h.n, h.s) * openness + reflection;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
