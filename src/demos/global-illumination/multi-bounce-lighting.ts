import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/hall',
  cutaway: true,
  camera: {
    target: [0, 0.6, 0],
    distance: 9,
    focal: 2.2,
    yaw: 0,
    pitch: 0.95,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.6, 1.3],
  },
  compare: { control: 'bounces', off: 1 },
  controls: [{ kind: 'slider', id: 'bounces', label: 'Bounces', min: 1, max: 6, step: 1, value: 5 }],
  shade: `
    // Daylight enters at the left end. Each turn of the corridor needs one more bounce to be lit.
    col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, int(u_bounces), key));`,
});
