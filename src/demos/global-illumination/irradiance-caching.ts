import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/sunroom',
  includes: ['patches'],
  cutaway: true,
  camera: {
    target: [1.0, 1.0, -0.8],
    distance: 6,
    focal: 2.2,
    yaw: -0.25,
    pitch: 0.3,
    yawRange: [-0.5, 0.4],
    pitchRange: [0.05, 0.7],
  },
  compare: { control: 'light', off: 0 },
  controls: [
    { kind: 'choice', id: 'light', label: 'Bounced light', options: ['Gathered at every pixel', 'Blended between cache points'], value: 1 },
    { kind: 'slider', id: 'spacing', label: 'Space between points in metres', min: 0.2, max: 0.8, step: 0.05, value: 0.5 },
    { kind: 'toggle', id: 'dots', label: 'Show the points', value: true },
  ],
  helpers: `
// Bounced light changes slowly across an open wall and fast in a corner.
// So the points are twice as close together where another surface is near.
float spacingAt(vec3 p, vec3 n) {
  return map(p + n * u_spacing).x < 0.7 * u_spacing ? 0.5 * u_spacing : u_spacing;
}`,
  shade: `
    if (u_light > 0.5) {
      float size = spacingAt(h.p, h.n);
      vec3 c = squareCentre(neighbourSquare(h.p, h.n, size, rand2(key, u_frame)), h.n, size);
      vec3 cn = normalAt(c);
      col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(c, cn, 2, key));
      if (u_dots > 0.5) {
        float away = distance(h.p, squareCentre(h.p, h.n, size));
        col = mix(col, vec3(1.0, 0.7, 0.1), 1.0 - smoothstep(0.02, 0.035, away));
      }
    } else {
      col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 2, key));
    }`,
});
