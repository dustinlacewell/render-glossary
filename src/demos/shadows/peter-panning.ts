import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/posts',
  camera: {
    target: [-0.2, 0.3, 0.1],
    distance: 5.2,
    focal: 2.2,
    yaw: -0.25,
    pitch: 0.45,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.08, 1.3],
  },
  compare: { control: 'bias', off: 0.03 },
  controls: [{ kind: 'slider', id: 'bias', label: 'Depth bias', min: 0.03, max: 0.8, step: 0.01, value: 0.55 }],
  lightView: sunMap('vec3(0.0)', 4),
  // The bias pushes the whole shadow away from the light. Too much, and it leaves the feet of the thing that casts it.
  lit: 'lit = shadowPCF(0, h.p + h.n * 0.02, u_bias, 448.0, 1);',
});
