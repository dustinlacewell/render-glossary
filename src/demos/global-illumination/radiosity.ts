import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/boxroom',
  defines: '#define BOUNCE_RAYS 4',
  includes: ['patches'],
  cutaway: true,
  camera: {
    target: [0, 1.5, 0],
    distance: 7.5,
    focal: 2.2,
    yaw: 0,
    pitch: 0.05,
    yawRange: [-0.4, 0.4],
    pitchRange: [0.0, 0.4],
  },
  compare: { control: 'view', off: 0 },
  controls: [
    { kind: 'choice', id: 'view', label: 'Show', options: ['The patches', 'Blended between patches'], value: 1 },
    { kind: 'slider', id: 'size', label: 'Patch size in metres', min: 0.15, max: 0.8, step: 0.05, value: 0.4 },
    { kind: 'slider', id: 'passes', label: 'Bounces', min: 1, max: 5, step: 1, value: 4 },
  ],
  shade: `
    // Every surface is cut into patches. A patch has one value: the light that reaches its centre
    // from the panel and from every other patch.
    vec3 at = u_view > 0.5 ? neighbourSquare(h.p, h.n, u_size, rand2(key, u_frame)) : h.p;
    vec3 c = squareCentre(at, h.n, u_size);
    vec3 cn = normalAt(c);
    col = h.s.albedo * gatheredLight(c, cn, int(u_passes), key) + h.s.emit;
    if (u_view < 0.5) col *= 1.0 - 0.4 * squareLines(h.p, h.n, u_size, 0.012);`,
});
