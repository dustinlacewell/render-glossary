import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/gallery',
  includes: ['lightprobes'],
  cutaway: true,
  camera: {
    target: [0, 1.3, 0],
    distance: 9.3,
    focal: 2.2,
    yaw: 0,
    pitch: 0.15,
    yawRange: [-0.4, 0.4],
    pitchRange: [0.03, 0.5],
  },
  compare: { control: 'light', off: 0 },
  controls: [
    { kind: 'choice', id: 'light', label: 'Bounced light', options: ['Gathered at every pixel', 'Read from a probe grid'], value: 1 },
    { kind: 'choice', id: 'spacing', label: 'Probes', options: ['1 m apart', '2 m apart'], value: 0 },
  ],
  helpers: `
vec3 gridOrigin() { return u_spacing < 0.5 ? vec3(-3.5, 0.5, -1.5) : vec3(-3.0, 0.7, -1.0); }
float gridSpacing() { return u_spacing < 0.5 ? 1.0 : 2.0; }
ivec3 gridCount() { return u_spacing < 0.5 ? ivec3(8, 3, 4) : ivec3(4, 2, 2); }`,
  shade: `
    if (u_light > 0.5) {
      // The pixel takes the light at the probes around it, not at its own position.
      vec3 probe = gridCorner(h.p + h.n * 0.05, gridOrigin(), gridSpacing(), gridCount(), rand3(key, u_frame));
      col = shadeGathered(h.p, h.n, h.v, h.s, probeLight(probe, h.n, 2, key));
    } else {
      col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 2, key));
    }`,
  after: `
  if (u_light > 0.5) {
    vec3 ro = camPos();
    vec3 rd = -h.v;
    vec3 c;
    float t = gridBallHit(ro, rd, gridOrigin(), gridSpacing(), gridCount(), 0.09, 0.0, c);
    if (t > 0.0 && (!h.hit || t < distance(h.p, ro))) col = probeLight(c, normalize(ro + rd * t - c), 2, key);
  }`,
});
