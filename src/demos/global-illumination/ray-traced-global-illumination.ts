import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/doorway',
  defines: '#define BOUNCE_RAYS 8',
  cutaway: true,
  camera: {
    target: [0.3, 1.0, 0],
    distance: 6,
    focal: 2.2,
    yaw: 0.15,
    pitch: 0.2,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.03, 0.5],
  },
  compare: { control: 'light', off: 0 },
  averageWhile: 'average',
  controls: [
    { kind: 'choice', id: 'light', label: 'Lighting', options: ['Sun and flat ambient', 'Ray-traced GI'], value: 1 },
    { kind: 'slider', id: 'rays', label: 'Rays per pixel', min: 1, max: 8, step: 1, value: 1 },
    { kind: 'toggle', id: 'average', label: 'Average frames', value: true },
  ],
  helpers: `
// A few rays from each pixel in each frame. One frame alone is all noise.
vec3 tracedLight(vec3 p, vec3 n, int rays, vec2 key) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < BOUNCE_RAYS; i++) {
    if (i >= rays) break;
    vec2 xi = rayRandom(key, i);
    sum += arrivingLight(p + n * 0.01, cosineDirection(n, xi), 2, xi);
  }
  return sum / float(rays);
}`,
  shade: `
    col = u_light > 0.5
      ? shadeGathered(h.p, h.n, h.v, h.s, tracedLight(h.p, h.n, int(u_rays), key))
      : shadeDirect(h.p, h.n, h.v, h.s);`,
});
