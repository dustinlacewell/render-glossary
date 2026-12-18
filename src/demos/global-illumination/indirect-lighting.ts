import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/doorway',
  cutaway: true,
  camera: {
    target: [0, 1.2, 0],
    distance: 7,
    focal: 2.2,
    yaw: 0,
    pitch: 0.15,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.03, 0.5],
  },
  compare: { control: 'part', off: 0 },
  controls: [{ kind: 'choice', id: 'part', label: 'Show', options: ['Direct light', 'Indirect light', 'Both'], value: 2 }],
  shade: `
    // Direct light comes straight from the sun or the sky. Indirect light has met a surface first.
    // Both lines fire the same rays, so their difference is the indirect part alone.
    vec3 direct = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 0, key));
    vec3 both = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 4, key));
    col = u_part < 0.5 ? direct : u_part < 1.5 ? both - direct : both;`,
});
