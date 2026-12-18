import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/sign',
  camera: {
    target: [0.0, 0.0, -1.5],
    distance: 6.0,
    focal: 2.2,
    yaw: 3.1,
    pitch: 0.8,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Method', options: ['Plain test', 'Variance'], value: 1 },
    { kind: 'slider', id: 'reduce', label: 'Light bleeding cut', min: 0, max: 0.7, step: 0.01, value: 0 },
  ],
  lightView: sunMap('vec3(0.5, 0.0, 1.2)', 5.5, 24),
  lit: `
    lit = u_method > 0.5
      ? shadowVariance(0, h.p + h.n * 0.02, 160.0, 3, u_reduce)
      : shadowHard(0, h.p + h.n * 0.04, 0.06, 160.0);`,
});
