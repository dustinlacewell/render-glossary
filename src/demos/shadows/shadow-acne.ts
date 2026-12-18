import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/slab',
  camera: {
    target: [0, 0.3, 0.2],
    distance: 5.2,
    focal: 2.2,
    yaw: -0.3,
    pitch: 0.5,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'bias', off: 0 },
  controls: [
    { kind: 'toggle', id: 'bias', label: 'Depth bias', value: true },
    { kind: 'slider', id: 'size', label: 'Map size in texels', min: 48, max: 512, step: 16, value: 144 },
  ],
  lightView: sunMap('vec3(0.0)', 5),
  // With no bias, a lit surface is tested against its own stored depth, and loses about half the time.
  lit: 'lit = shadowHard(0, h.p, u_bias > 0.5 ? 0.16 : 0.0, u_size);',
});
