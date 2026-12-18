import { PROBE_METHOD, probeDemo } from '../../demokit/probes.ts';

export default probeDemo({
  camera: {
    target: [0, 0.3, -1],
    distance: 3.6,
    focal: 1.7,
    yaw: 0.35,
    pitch: 0.35,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.15, 0.9],
    sway: 0.22,
  },
  off: PROBE_METHOD.rayTraced,
  on: PROBE_METHOD.uncorrected,
});
