import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.6, 0],
    distance: 5.4,
    focal: 2.6,
    yaw: 0,
    pitch: 0.18,
    yawRange: [-0.9, 0.9],
    pitchRange: [0.03, 0.9],
  },
  compare: { control: 'model', off: 0 },
  controls: [
    { kind: 'choice', id: 'model', label: 'Model', options: ['No highlight', 'Phong', 'Blinn-Phong', 'GGX'], value: 3 },
    { kind: 'slider', id: 'rough', label: 'Roughness', min: 0.05, max: 1, step: 0.01, value: 0.3 },
  ],
  passes: [
    {
      fragment: `
#define SPHERE_ROUGH u_rough
#include "scenes/spheres"
#include "view"
vec3 highlight(vec3 n, vec3 v, vec3 l, vec3 f0, float rough) {
  float a = max(rough * rough, 0.002);
  float shininess = 2.0 / (a * a) - 2.0;
  if (u_model < 0.5) return vec3(0.0);
  if (u_model < 1.5) {
    float e = shininess * 0.25;
    return f0 * (e + 2.0) / (2.0 * PI) * pow(max(dot(reflect(-l, n), v), 0.0), e);
  }
  vec3 h = normalize(v + l);
  float nh = max(dot(n, h), 0.0);
  if (u_model < 2.5) return f0 * (shininess + 8.0) / (8.0 * PI) * pow(nh, shininess);
  return fresnelSchlick(dot(v, h), f0) * distributionGGX(nh, a) *
         visibilitySmith(max(dot(n, v), 1e-3), max(dot(n, l), 0.0), a);
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    vec3 diffuse = h.s.albedo * (1.0 - h.s.metal);
    float nl = max(dot(h.n, SUN_DIR), 0.0);
    float lit = nl > 0.0 ? sunShadow(h.p + h.n * 0.01) : 0.0;
    vec3 spec = highlight(h.n, h.v, SUN_DIR, specularColor(h.s), h.s.rough);
    col = (diffuse / PI + spec) * SUN_COL * nl * lit + diffuse * ambientLight(h.n) + h.s.emit;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
