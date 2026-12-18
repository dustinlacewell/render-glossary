import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/nightroom',
  defines: `
#define GLOW u_power
#define BOUNCE_RAYS 6`,
  cutaway: true,
  camera: {
    target: [0, 1.3, 0],
    distance: 8,
    focal: 2.2,
    yaw: 0.1,
    pitch: 0.12,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.03, 0.5],
  },
  compare: { control: 'lights', off: 0 },
  controls: [
    { kind: 'choice', id: 'lights', label: 'Glowing surfaces', options: ['Glow only', 'Glow lights the room'], value: 1 },
    { kind: 'slider', id: 'power', label: 'Brightness', min: 0.3, max: 2, step: 0.05, value: 1 },
  ],
  shade: `
    // A glowing surface always shows its own colour. It lights other things only when rays can find it.
    vec3 gathered = u_lights > 0.5 ? gatheredLight(h.p, h.n, 3, key) : vec3(0.0);
    col = h.s.albedo * gathered + h.s.emit;`,
});
