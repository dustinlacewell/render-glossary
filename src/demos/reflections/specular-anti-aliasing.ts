import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  animate: true,
  camera: {
    target: [0, 0.3, -5],
    distance: 8,
    focal: 2,
    yaw: 0.1,
    pitch: 0.1,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.04, 0.6],
  },
  compare: { control: 'aa', off: 0 },
  controls: [
    { kind: 'toggle', id: 'aa', label: 'Specular anti-aliasing', value: true },
  ],
  passes: [
    {
      fragment: `
#include "scenes/runway"
#include "view"
const float FACETS_PER_METRE = 90.0;
const float FACET_TILT = 0.3;

// Tiny random facets, smaller than a pixel in the distance. "keep" scales how much of the tilt is left.
vec3 bumped(vec3 n, vec3 p, float keep) {
  vec2 cell = floor(p.xz * FACETS_PER_METRE) + floor(p.y * FACETS_PER_METRE) * 17.0;
  vec3 g = vec3(hash22(cell), hash12(cell + 3.0)) * 2.0 - 1.0;
  return normalize(n + keep * FACET_TILT * (g - n * dot(g, n)));
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    // How many facets fall inside this pixel. Above one, the pixel cannot resolve them.
    vec2 footprint = fwidth(h.p.xz * FACETS_PER_METRE);
    float hidden = u_aa > 0.5 ? smoothstep(0.5, 2.0, max(footprint.x, footprint.y)) : 0.0;
    // Flatten the detail the pixel cannot show, and give its spread to the roughness instead.
    vec3 n = bumped(h.n, h.p, 1.0 - hidden);
    float a = h.s.rough * h.s.rough;
    float lostVariance = hidden * FACET_TILT * FACET_TILT * 0.33;
    a = sqrt(a * a + min(2.0 * lostVariance, 0.18));
    // A low light ahead of the camera swings, so its highlight slides over the floor.
    vec3 l = normalize(vec3(0.5 * sin(u_time * 0.4), 0.3, -0.9));
    vec3 hv = normalize(h.v + l);
    float nl = max(dot(n, l), 0.0);
    vec3 spec = fresnelSchlick(dot(h.v, hv), specularColor(h.s)) * distributionGGX(max(dot(n, hv), 0.0), a) *
                visibilitySmith(max(dot(n, h.v), 1e-3), nl, a);
    col = spec * vec3(1.0, 0.93, 0.8) * nl + specularColor(h.s) * ambientLight(n);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
