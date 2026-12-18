import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/gallery',
  includes: ['lightprobes'],
  cutaway: true,
  camera: {
    target: [1.0, 1.0, 0],
    distance: 6.5,
    focal: 2.2,
    yaw: 0.1,
    pitch: 0.18,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.03, 0.6],
  },
  compare: { control: 'test', off: 0 },
  controls: [{ kind: 'choice', id: 'test', label: 'Probe grid', options: ['Plain blend', 'With the visibility test'], value: 1 }],
  helpers: `
const vec3 GRID = vec3(-3.0, 0.7, -1.0);
const float SPACING = 2.0;
const ivec3 COUNT = ivec3(4, 2, 2);

// One of the eight probes around p, picked by its weight. The plain weight is the smooth blend.
// The test removes a probe that p cannot see, and turns down a probe that is behind the surface.
// A real DDGI probe stores how far it sees in each direction and compares. Here a ray does the test.
vec3 pickProbe(vec3 p, vec3 n, bool tested, float pick) {
  vec3 g = (p - GRID) / SPACING;
  vec3 base = floor(g);
  vec3 f = fract(g);
  vec3 probes[8];
  float weights[8];
  float total = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 corner = vec3(float(i & 1), float((i >> 1) & 1), float((i >> 2) & 1));
    vec3 probe = GRID + clamp(base + corner, vec3(0.0), vec3(COUNT - 1)) * SPACING;
    vec3 blend = mix(1.0 - f, f, corner);
    float w = blend.x * blend.y * blend.z + 0.001;
    if (tested) {
      float facing = 0.5 * dot(normalize(probe - p), n) + 0.5;
      w *= facing * facing + 0.05;
      if (!clearBetween(p + n * 0.03, probe)) w = 0.0;
    }
    probes[i] = probe;
    weights[i] = w;
    total += w;
  }
  if (total < 1e-5) return gridCorner(p, GRID, SPACING, COUNT, vec3(pick));
  float mark = pick * total;
  for (int i = 0; i < 8; i++) {
    mark -= weights[i];
    if (mark <= 0.0) return probes[i];
  }
  return probes[7];
}`,
  shade: `
    vec3 probe = pickProbe(h.p, h.n, u_test > 0.5, rand2(key, u_frame).x);
    col = shadeGathered(h.p, h.n, h.v, h.s, probeLight(probe, h.n, 2, key));`,
  after: `
  vec3 ro = camPos();
  vec3 rd = -h.v;
  vec3 c;
  float t = gridBallHit(ro, rd, GRID, SPACING, COUNT, 0.1, 0.0, c);
  if (t > 0.0 && (!h.hit || t < distance(h.p, ro))) col = probeLight(c, normalize(ro + rd * t - c), 2, key);`,
});
