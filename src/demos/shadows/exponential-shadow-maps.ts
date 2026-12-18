import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/canopy',
  camera: {
    target: [2.6, 0.3, 1.8],
    distance: 4.4,
    focal: 2.2,
    yaw: -0.5,
    pitch: 0.6,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Method', options: ['Plain test', 'Exponential'], value: 1 },
    { kind: 'slider', id: 'sharp', label: 'Sharpness', min: 10, max: 300, step: 5, value: 120 },
  ],
  lightView: sunMap('vec3(1.0, 0.0, 0.8)', 5.5, 20),
  lit: `
    lit = u_method > 0.5
      ? shadowExponential(0, h.p + h.n * 0.02, 256.0, 2, u_sharp)
      : shadowHard(0, h.p + h.n * 0.03, 0.05, 256.0);`,
});
