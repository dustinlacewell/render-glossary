import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  caption: 'Across: view angle, grazing on the left. Up: roughness. Red is the scale. Green is the bias.',
  controls: [{ kind: 'choice', id: 'view', label: 'Channel', options: ['Both', 'Scale', 'Bias'], value: 0 }],
  passes: [
    {
      fragment: `
#include "brdf"
float radicalInverse(uint bits) {
  bits = (bits << 16u) | (bits >> 16u);
  bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
  bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
  bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
  bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
  return float(bits) * 2.3283064365386963e-10;
}

float shadowing(float nx, float rough) {
  float k = rough * rough * 0.5;
  return nx / (nx * (1.0 - k) + k);
}

// The specular response to a white environment, split into a scale and a bias on F0.
vec2 integrateBRDF(float nv, float rough) {
  const uint SAMPLES = 96u;
  vec3 v = vec3(sqrt(1.0 - nv * nv), 0.0, nv);
  vec2 sum = vec2(0.0);
  for (uint i = 0u; i < SAMPLES; i++) {
    vec2 xi = vec2(float(i) / float(SAMPLES), radicalInverse(i));
    vec3 h = sampleGGX(xi, rough * rough);
    vec3 l = 2.0 * dot(v, h) * h - v;
    float nl = saturate(l.z);
    float vh = saturate(dot(v, h));
    if (nl > 0.0) {
      float g = shadowing(nv, rough) * shadowing(nl, rough) * vh / (max(h.z, 1e-4) * nv);
      float fc = pow(1.0 - vh, 5.0);
      sum += vec2(1.0 - fc, fc) * g;
    }
  }
  return sum / float(SAMPLES);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 ab = integrateBRDF(max(uv.x, 0.002), max(uv.y, 0.03));
  vec3 col = u_view < 0.5 ? vec3(ab, 0.0) : u_view < 1.5 ? vec3(ab.x) : vec3(ab.y);
  fragColor = vec4(pow(col, vec3(1.0 / 2.2)), 0.0);
}`,
    },
  ],
};

export default demo;
