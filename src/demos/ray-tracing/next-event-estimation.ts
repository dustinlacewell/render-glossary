import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/lamproom',
  defines: `
#define LAMP_SIZE u_size
// The lamp gives the same total light at any size.
#define LAMP_GLOW (vec3(22.0, 19.5, 16.0) * 0.1225 / (u_size * u_size))`,
  camera: {
    target: [-0.3, 1.2, 0],
    distance: 6.4,
    focal: 2.2,
    yaw: -0.2,
    pitch: 0.14,
    yawRange: [-0.45, 0.45],
    pitchRange: [0.0, 0.5],
  },
  compare: { control: 'find', off: 0 },
  averageWhile: 'average',
  controls: [
    { kind: 'choice', id: 'find', label: 'The lamp is', options: ['Found by chance', 'Sent a ray at each bounce'], value: 1 },
    { kind: 'slider', id: 'size', label: 'Lamp size in metres', min: 0.1, max: 0.8, step: 0.05, value: 0.25 },
    { kind: 'toggle', id: 'average', label: 'Average frames', value: false },
  ],
  shade: `
    // Both sides follow one path for each pixel. On the right, each matte surface on the path also
    // sends one ray straight at the lamp. That ray is the "next event".
    PathOptions o = PathOptions(4, u_find > 0.5, false, true, vec3(0.0), false, 0.0);
    col = pathLight(ro, rd, o, key, u_frame);`,
});
