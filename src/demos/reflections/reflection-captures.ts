import { PROBE_METHOD, probeDemo } from '../../demokit/probes.ts';

export default probeDemo({
  camera: {
    target: [0.4, 0.2, -0.6],
    distance: 3.4,
    focal: 1.5,
    yaw: -0.4,
    pitch: 0.55,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.15, 0.9],
    sway: 0.18,
  },
  off: PROBE_METHOD.uncorrected,
  on: PROBE_METHOD.sphere,
});
