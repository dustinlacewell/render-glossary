import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/terrace',
  camera: {
    target: [0, 0.55, 0],
    distance: 5.4,
    focal: 2.2,
    yaw: 0.35,
    pitch: 0.18,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.2],
  },
  compare: { control: 'depth', off: 0 },
  controls: [{ kind: 'slider', id: 'depth', label: 'Rays followed after the first', min: 0, max: 6, step: 1, value: 5 }],
  shade: `
    // One ray from the eye finds the nearest shape. From there one ray goes to the sun, to ask about shadow.
    // A mirror sends one more ray on. Glass sends one through or one back. Matte surfaces send none.
    PathOptions o = PathOptions(int(u_depth), true, true, false, 0.5 * (SKY_ZENITH + SKY_HORIZON), false, 0.0);
    col = pathLight(ro, rd, o, key, u_frame);`,
});
