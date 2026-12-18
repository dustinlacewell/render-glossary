import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/yard',
  camera: {
    target: [-0.3, 0.4, -0.3],
    distance: 6.5,
    focal: 2.2,
    yaw: 2.6,
    pitch: 0.6,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Method', options: ['Shadow map', 'Ray traced'], value: 1 },
    { kind: 'slider', id: 'light', label: 'Sun size', min: 0, max: 0.1, step: 0.005, value: 0.03 },
  ],
  lightView: sunMap('vec3(0.0)', 5),
  lit: `
    // A ray toward a random point on the sun's disc. No map, so no texels and no bias.
    lit = u_method > 0.5
      ? areaShadow(h.p, h.n, SUN_DIR, u_light, rand2(gl_FragCoord.xy, u_frame))
      : shadowPCF(0, h.p + h.n * 0.04, 0.06, 192.0, 1);`,
});
