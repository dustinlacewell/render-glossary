import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/sunroom',
  includes: ['patches'],
  cutaway: true,
  camera: {
    target: [-0.6, 0.3, 0.4],
    distance: 5.5,
    focal: 2.2,
    yaw: 0.2,
    pitch: 0.45,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.15, 1.0],
  },
  compare: { control: 'light', off: 0 },
  controls: [
    { kind: 'choice', id: 'light', label: 'Lighting', options: ['Worked out live', 'Read from a lightmap'], value: 1 },
    { kind: 'slider', id: 'texels', label: 'Texels per metre', min: 2, max: 12, step: 1, value: 5 },
    { kind: 'slider', id: 'move', label: 'Move the ball', min: 0, max: 1, step: 0.01, value: 0.7 },
  ],
  before: 'moved = vec3(-1.3 * u_move, 0.0, -0.3 * u_move);',
  shade: `
    if (u_light < 0.5 || h.id == SUNROOM_BALL) {
      // The ball moves, so no lightmap covers it. It is always lit live.
      col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 2, key));
    } else {
      // The lightmap was baked with the ball at its first position. Each texel holds the sun, its shadows
      // and the bounced light at one square of surface. A pixel blends the four texels around it.
      vec3 placed = moved;
      moved = vec3(0.0);
      float size = 1.0 / u_texels;
      vec3 c = squareCentre(neighbourSquare(h.p, h.n, size, rand2(key, u_frame)), h.n, size);
      vec3 cn = normalAt(c);
      vec3 sun = SUN_COL * max(dot(cn, SUN_DIR), 0.0) * sunShadow(c + cn * 0.01) / PI;
      col = h.s.albedo * (sun + gatheredLight(c, cn, 2, key)) + h.s.emit;
      moved = placed;
    }`,
});
