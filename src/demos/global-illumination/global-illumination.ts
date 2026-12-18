import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/sunroom',
  cutaway: true,
  camera: {
    target: [0, 1.4, 0],
    distance: 8,
    focal: 2.2,
    yaw: 0,
    pitch: 0.12,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.03, 0.5],
  },
  compare: { control: 'light', off: 0 },
  controls: [{ kind: 'choice', id: 'light', label: 'Lighting', options: ['Sun and flat ambient', 'Global illumination'], value: 1 }],
  shade: `
    // On the left, everything the sun misses gets one fixed colour. On the right, light is followed
    // from surface to surface, so the sunlit rug lights the room.
    col = u_light > 0.5
      ? shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 4, key))
      : shadeDirect(h.p, h.n, h.v, h.s);`,
});
