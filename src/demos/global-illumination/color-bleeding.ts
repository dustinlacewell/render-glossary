import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/corner',
  defines: `
vec3 wallColour() {
  return u_wall < 0.5 ? vec3(0.85, 0.13, 0.1) : u_wall < 1.5 ? vec3(0.15, 0.62, 0.2) : vec3(0.12, 0.25, 0.85);
}
#define WALL_COLOUR wallColour()`,
  camera: {
    target: [0, 0.6, -0.2],
    distance: 6,
    focal: 2.2,
    yaw: 0.25,
    pitch: 0.3,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.1, 1.2],
  },
  compare: { control: 'bounce', off: 0 },
  controls: [
    { kind: 'choice', id: 'bounce', label: 'Light', options: ['Sun and sky only', 'With bounced light'], value: 1 },
    { kind: 'choice', id: 'wall', label: 'Wall colour', options: ['Red', 'Green', 'Blue'], value: 0 },
  ],
  shade: `
    // Both sides have the same sun and sky. The right side adds the light that comes off the wall.
    col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, u_bounce > 0.5 ? 3 : 0, key));`,
});
