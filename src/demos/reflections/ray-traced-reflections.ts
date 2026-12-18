import { rayTracedDemo } from '../../demokit/rayTraced.ts';

export default rayTracedDemo({
  scene: 'scenes/chrome',
  camera: {
    target: [0, 1, 0],
    distance: 5.2,
    focal: 2.3,
    yaw: 0,
    pitch: 0.22,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.2],
  },
  offBounces: 0,
  bounces: 1,
});
