import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/sign',
  camera: {
    target: [0.0, 0.0, -1.3],
    distance: 4.8,
    focal: 2.2,
    yaw: 2.75,
    pitch: 0.7,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [{ kind: 'choice', id: 'method', label: 'Method', options: ['Variance', 'Moment'], value: 1 }],
  lightView: sunMap('vec3(0.5, 0.0, 1.2)', 5.5, 24),
  lit: `
    vec3 at = h.p + h.n * 0.02;
    lit = u_method > 0.5 ? shadowMoment(0, at, 160.0, 3) : shadowVariance(0, at, 160.0, 3, 0.0);`,
});
