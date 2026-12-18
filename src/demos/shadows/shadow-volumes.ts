import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/table',
  camera: {
    target: [-0.2, 0.45, 0.2],
    distance: 4.4,
    focal: 2.2,
    yaw: 0.1,
    pitch: 0.4,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Method', options: ['Shadow map', 'Shadow volume'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'The volumes'], value: 0 },
  ],
  lightView: sunMap('vec3(0.0)', 4),
  helpers: `
// How much of the way to a point lies inside a shadow volume: the space behind each object, away from the sun.
float volumeAlong(vec3 from, vec3 to) {
  const int STEPS = 24;
  float inside = 0.0;
  for (int i = 0; i < STEPS; i++) {
    vec3 at = mix(from, to, (float(i) + 0.5) / float(STEPS));
    if (map(at).x > 0.02) inside += 1.0 - rayShadow(at, vec3(0.0), SUN_DIR);
  }
  return inside / float(STEPS);
}`,
  lit: `
    // A shadow volume gives an exact answer for every pixel: it is inside a volume, or it is not.
    lit = u_method > 0.5 ? rayShadow(h.p, h.n, SUN_DIR) : shadowHard(0, h.p + h.n * 0.04, 0.06, 128.0);`,
  after: 'if (u_view > 0.5) col = mix(col, vec3(0.15, 0.3, 0.9), min(volumeAlong(camPos(), h.p) * 2.5, 0.75));',
});
