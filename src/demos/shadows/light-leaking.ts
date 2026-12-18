import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/panel',
  camera: {
    target: [0, 0.5, 0.6],
    distance: 5.4,
    focal: 2.2,
    yaw: 0.5,
    pitch: 0.42,
    yawRange: [-1.3, 1.3],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'bias', off: 0.3 },
  controls: [{ kind: 'slider', id: 'bias', label: 'Depth bias', min: 0.01, max: 0.5, step: 0.01, value: 0.03 }],
  lightView: sunMap('vec3(0.0)', 4.5),
  // The wall is 4 cm thick. A bias larger than that lets the test look straight through it.
  lit: 'lit = shadowPCF(0, h.p + h.n * 0.03, u_bias, 448.0, 1);',
});
