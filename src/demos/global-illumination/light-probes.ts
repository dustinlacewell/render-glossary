import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/arcade',
  includes: ['lightprobes'],
  camera: {
    target: [0, 1.0, 0.3],
    distance: 9.5,
    focal: 2.4,
    yaw: 0,
    pitch: 0.22,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.08, 0.8],
  },
  compare: { control: 'light', off: 0 },
  controls: [
    { kind: 'choice', id: 'light', label: 'Light on the ball', options: ['Flat ambient', 'Light probes'], value: 1 },
    { kind: 'slider', id: 'move', label: 'Move the ball', min: 0, max: 1, step: 0.01, value: 0.64 },
  ],
  helpers: `
// Five probes in a row above the walk, two metres apart.
vec3 probeAt(float i) { return vec3(-4.0 + 2.0 * i, 1.1, 0.3); }

// One of the two probes on each side of the ball, picked by how near each one is.
vec3 ballProbe(vec3 ball, float pick) {
  float g = clamp((ball.x + 4.0) / 2.0, 0.0, 4.0);
  return probeAt(min(floor(g) + step(pick, fract(g)), 4.0));
}`,
  before: 'moved = vec3(7.2 * u_move, 0.0, 0.0);',
  shade: `
    if (h.id == ARCADE_BALL) {
      // The walk and the wall stand still, so their bounced light can be worked out ahead of time.
      // The ball moves. It takes its bounced light from the probes nearest to it.
      vec3 probe = ballProbe(ARCADE_START + moved, rand2(key, u_frame).x);
      col = u_light > 0.5
        ? shadeGathered(h.p, h.n, h.v, h.s, probeLight(probe, h.n, 2, key))
        : shadeDirect(h.p, h.n, h.v, h.s);
    } else {
      col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 2, key));
    }`,
  after: `
  if (u_light > 0.5) {
    // Each small ball shows what its probe stores.
    vec3 ro = camPos();
    vec3 rd = -h.v;
    float limit = h.hit ? distance(h.p, ro) : 1e9;
    for (int i = 0; i < 5; i++) {
      vec3 c = probeAt(float(i));
      float t = ballHit(ro, rd, c, 0.2);
      if (t > 0.0 && t < limit) {
        limit = t;
        col = probeLight(c, normalize(ro + rd * t - c), 2, key);
      }
    }
  }`,
});
