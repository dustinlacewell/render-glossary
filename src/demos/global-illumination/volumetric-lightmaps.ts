import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/gallery',
  includes: ['lightprobes'],
  cutaway: true,
  camera: {
    target: [0, 1.1, 0.4],
    distance: 9,
    focal: 2.2,
    yaw: 0.15,
    pitch: 0.3,
    yawRange: [-0.4, 0.4],
    pitchRange: [0.05, 0.7],
  },
  compare: { control: 'layout', off: 0 },
  controls: [
    { kind: 'choice', id: 'layout', label: 'Probes', options: ['Even grid', 'More near surfaces'], value: 1 },
    { kind: 'slider', id: 'move', label: 'Move the ball', min: 0, max: 1, step: 0.01, value: 0.3 },
  ],
  helpers: `
const vec3 VOLUME = vec3(-3.75, 0.4, -1.75);
const ivec3 COARSE = ivec3(8, 3, 4);
const ivec3 FINE = ivec3(16, 5, 8);

// Distance to the room alone. The volume is baked before the ball exists.
float roomDistance(vec3 p) {
  vec3 placed = moved;
  moved = vec3(0.0, -50.0, 0.0);
  float d = map(p).x;
  moved = placed;
  return d;
}

// Near a surface the light changes fast, so the volume keeps probes half a metre apart there.
bool fineHere(vec3 p) { return u_layout > 0.5 && roomDistance(p) < 0.9; }`,
  before: 'moved = vec3(4.6 * u_move, 0.0, 0.0);',
  shade: `
    if (h.id == GALLERY_BALL) {
      // The rooms have a lightmap. The ball moves, so it reads the volume of probes in the air.
      vec3 pick = rand3(key, u_frame);
      vec3 probe = fineHere(h.p) ? gridCorner(h.p, VOLUME, 0.5, FINE, pick) : gridCorner(h.p, VOLUME, 1.0, COARSE, pick);
      col = shadeGathered(h.p, h.n, h.v, h.s, probeLight(probe, h.n, 2, key));
    } else {
      col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(h.p, h.n, 2, key));
    }`,
  after: `
  vec3 ro = camPos();
  vec3 rd = -h.v;
  float limit = h.hit ? distance(h.p, ro) : 1e9;
  vec3 c;
  float t = gridBallHit(ro, rd, VOLUME, 1.0, COARSE, 0.07, 0.0, c);
  if (t > 0.0 && t < limit) {
    limit = t;
    col = probeLight(c, normalize(ro + rd * t - c), 2, key);
  }
  if (u_layout > 0.5) {
    // A fine probe exists only near a surface. Step along the ray from one fine grid point to the
    // next until one that exists is found.
    float after = 0.0;
    for (int i = 0; i < 4; i++) {
      vec3 probe;
      float tb = gridBallHit(ro, rd, VOLUME, 0.5, FINE, 0.04, after, probe);
      if (tb < 0.0 || tb > limit) break;
      float d = roomDistance(probe);
      if (d < 0.9 && d > 0.03) {
        col = probeLight(probe, normalize(ro + rd * tb - probe), 2, key);
        break;
      }
      after = tb;
    }
  }`,
});
