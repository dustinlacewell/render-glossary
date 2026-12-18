import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.2, 0.5, 0.6],
    distance: 6.5,
    focal: 2.2,
    yaw: -0.75,
    pitch: 0.22,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.08, 1.2],
  },
  compare: { control: 'rays', off: 0 },
  controls: [
    { kind: 'choice', id: 'rays', label: 'Reflection rays are traced against', options: ['The exact shapes', 'A coarse distance field'], value: 1 },
    { kind: 'slider', id: 'cell', label: 'Cell size of the field in metres', min: 0.1, max: 0.6, step: 0.02, value: 0.3 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/yard"
#include "view"

// The scene as a software tracer keeps it: the distance to the nearest surface, stored only at the
// points of a coarse grid and blended between them. Anything thinner than a cell is lost, and
// sharp corners come out round.
float coarseField(vec3 p) {
  vec3 g = p / u_cell - 0.5;
  vec3 b = floor(g);
  vec3 f = fract(g);
  float sum = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 corner = vec3(float(i & 1), float((i >> 1) & 1), float(i >> 2));
    vec3 w = mix(1.0 - f, f, corner);
    sum += w.x * w.y * w.z * map((b + corner + 0.5) * u_cell).x;
  }
  return sum;
}

// A march through the coarse field, then the colour of whatever exact surface is nearest to where it ended.
vec3 softwareRay(vec3 ro, vec3 rd) {
  float t = 0.1;
  for (int i = 0; i < 64; i++) {
    float d = coarseField(ro + rd * t);
    if (d < 0.02) {
      vec3 p = ro + rd * t;
      vec2 e = vec2(0.5 * u_cell, 0.0);
      vec3 n = normalize(vec3(coarseField(p + e.xyy) - coarseField(p - e.xyy), coarseField(p + e.yxy) - coarseField(p - e.yxy), coarseField(p + e.yyx) - coarseField(p - e.yyx)));
      return shadeDirect(p + n * 0.05, n, -rd, surfaceOf(int(map(p).y), p));
    }
    t += max(d, 0.02);
    if (t > 30.0) break;
  }
  return sky(rd);
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    col = shadeDirect(h.p, h.n, h.v, h.s);
    if (h.id == 0) {
      // The ground is polished here, so that the reflection rays show.
      vec3 r = reflect(-h.v, h.n);
      vec3 mirrored = u_rays > 0.5 ? softwareRay(h.p + h.n * 0.02, r) : radiance(h.p + h.n * 0.02, r);
      col = 0.45 * col + 0.55 * mirrored;
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
