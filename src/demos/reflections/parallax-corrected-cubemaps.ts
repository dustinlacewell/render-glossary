import { PROBE_METHOD, probeDemo } from '../../demokit/probes.ts';

export default probeDemo({
  camera: {
    target: [0, 0.1, -1.6],
    distance: 3.8,
    focal: 1.9,
    yaw: 0,
    pitch: 0.28,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.15, 0.9],
    sway: 0.3,
  },
  off: PROBE_METHOD.uncorrected,
  on: PROBE_METHOD.box,
});
