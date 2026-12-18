import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/yard',
  camera: {
    target: [-0.6, 0.2, -0.9],
    distance: 4.2,
    focal: 2.2,
    yaw: 0.35,
    pitch: 0.75,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'taps', off: 0 },
  controls: [
    { kind: 'choice', id: 'taps', label: 'Filter', options: ['1 test', '3 x 3 tests', '5 x 5 tests', '7 x 7 tests'], value: 2 },
    { kind: 'slider', id: 'size', label: 'Map size in texels', min: 48, max: 512, step: 16, value: 128 },
  ],
  lightView: sunMap('vec3(0.0)', 5),
  lit: `
    // The map covers 10 metres. The allowed error grows with the texel, as it does in an engine.
    float texel = 10.0 / u_size;
    vec3 at = h.p + h.n * max(0.03, 0.4 * texel);
    lit = u_taps < 0.5
      ? shadowHard(0, at, max(0.05, texel), u_size)
      : shadowPCF(0, at, h.n, max(0.03, 0.4 * texel), u_size, int(u_taps));`,
});
