import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/fence',
  camera: {
    target: [-0.4, 0.3, 0.6],
    distance: 6.2,
    focal: 2.1,
    yaw: 0.25,
    pitch: 0.5,
    yawRange: [-1.3, 1.3],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Filter', options: ['PCF', 'PCSS'], value: 1 },
    { kind: 'slider', id: 'light', label: 'Light size', min: 0.01, max: 0.12, step: 0.005, value: 0.06 },
  ],
  lightView: sunMap('vec3(0.0, 0.0, 1.0)', 6),
  lit: `
    vec3 at = h.p + h.n * 0.03;
    // PCF blurs every shadow edge by the same amount. PCSS widens the blur with the distance to the blocker.
    lit = u_method > 0.5
      ? shadowPCSS(0, at, h.n, 0.03, 448.0, u_light, rand2(gl_FragCoord.xy, u_frame))
      : shadowPCF(0, at, h.n, 0.03, 448.0, 2);`,
});
