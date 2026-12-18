import { rayTracedDemo } from '../../demokit/rayTraced.ts';

export default rayTracedDemo({
  scene: 'scenes/mirrors',
  camera: {
    target: [0.9, 0.9, 0],
    distance: 2.6,
    focal: 1.6,
    yaw: -1.42,
    pitch: 0.1,
    yawRange: [-1.57, -0.9],
    pitchRange: [0.03, 0.5],
  },
  offBounces: 1,
  bounces: 5,
  maxBounces: 8,
});
