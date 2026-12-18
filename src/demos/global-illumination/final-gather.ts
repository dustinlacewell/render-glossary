import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/boxroom',
  defines: '#define BOUNCE_RAYS 2',
  includes: ['patches'],
  cutaway: true,
  camera: {
    target: [0.2, 0.9, 0.2],
    distance: 5.5,
    focal: 2.2,
    yaw: 0.3,
    pitch: 0.25,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.05, 0.6],
  },
  compare: { control: 'gather', off: 0 },
  controls: [
    { kind: 'choice', id: 'gather', label: 'Show', options: ['The rough answer', 'After final gather'], value: 1 },
    { kind: 'slider', id: 'size', label: 'Patch size in metres', min: 0.3, max: 1, step: 0.05, value: 0.6 },
  ],
  helpers: `
// The rough answer: one value of light for each large patch of surface.
vec3 patchLight(vec3 p, vec3 n, vec2 key) {
  vec3 c = squareCentre(p, n, u_size);
  vec3 cn = normalAt(c);
  return gatheredLight(c, cn, 3, key);
}

// Final gather: rays leave the pixel and read the rough answer where they land.
// The pixel gets sharp edges of its own. The rough answer only has to be right on average.
vec3 finalGather(vec3 p, vec3 n, vec2 key) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < BOUNCE_RAYS; i++) {
    vec2 xi = rayRandom(key, i);
    vec3 ro = p + n * 0.01;
    vec3 rd = cosineDirection(n, xi);
    int id;
    float t = trace(ro, rd, id);
    if (t < 0.0) {
      sum += skyDome(rd);
      continue;
    }
    vec3 q = ro + rd * t;
    Surface s = surfaceOf(id, q);
    sum += s.albedo * patchLight(q, normalAt(q), key + float(i) * 7.3) + s.emit;
  }
  return sum / float(BOUNCE_RAYS);
}`,
  shade: `
    col = h.s.albedo * (u_gather > 0.5 ? finalGather(h.p, h.n, key) : patchLight(h.p, h.n, key)) + h.s.emit;`,
});
