import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/mirrorroom',
  camera: {
    target: [0.6, 0.9, 0],
    distance: 6.2,
    focal: 2.2,
    yaw: -0.15,
    pitch: 0.24,
    yawRange: [-0.45, 0.45],
    pitchRange: [0.0, 0.5],
  },
  compare: { control: 'limit', off: 0 },
  controls: [
    { kind: 'choice', id: 'limit', label: 'Light of one path', options: ['No limit', 'Limited'], value: 1 },
    { kind: 'slider', id: 'most', label: 'Limit', min: 1, max: 20, step: 0.5, value: 2 },
  ],
  shade: `
    // The lamp is small and very bright. A path finds it now and then by way of the mirror wall or the mirror ball.
    // Such a path carries a huge value, and 64 frames are not enough to average it away.
    PathOptions o = PathOptions(5, true, false, true, vec3(0.0), false, u_limit > 0.5 ? u_most : 0.0);
    col = pathLight(ro, rd, o, key, u_frame);`,
});
