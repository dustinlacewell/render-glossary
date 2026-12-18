import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/doorway',
  defines: '#define BOUNCE_RAYS 2',
  includes: ['patches'],
  cutaway: true,
  camera: {
    target: [0.5, 0.9, 0],
    distance: 6,
    focal: 2.2,
    yaw: 0.3,
    pitch: 0.25,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.05, 0.6],
  },
  compare: { control: 'view', off: 0 },
  controls: [
    { kind: 'choice', id: 'view', label: 'Show', options: ['What the cache holds', 'The final picture'], value: 1 },
    { kind: 'slider', id: 'size', label: 'Cache square in centimetres', min: 10, max: 60, step: 5, value: 30 },
  ],
  helpers: `
// What the cache holds for the square of surface that p lies in: the light that the surface sends out.
vec3 cached(vec3 p, vec3 n, vec2 key) {
  float size = u_size * 0.01;
  vec3 c = squareCentre(p, n, size);
  vec3 cn = normalAt(c);
  Surface s = surfaceOf(int(map(c).y), c);
  vec3 sun = SUN_COL * max(dot(cn, SUN_DIR), 0.0) * sunShadow(c + cn * 0.01) / PI;
  return s.albedo * (sun + gatheredLight(c, cn, 1, key)) + s.emit;
}

// A ray that lands on a surface does not light that point again. It reads the cache there.
vec3 gatherFromCache(vec3 p, vec3 n, vec2 key) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < BOUNCE_RAYS; i++) {
    vec3 ro = p + n * 0.01;
    vec3 rd = cosineDirection(n, rayRandom(key, i));
    int id;
    float t = trace(ro, rd, id);
    vec3 q = ro + rd * t;
    sum += t < 0.0 ? skyDome(rd) : cached(q, normalAt(q), key + float(i) * 7.3);
  }
  return sum / float(BOUNCE_RAYS);
}`,
  shade: `
    col = u_view > 0.5
      ? shadeGathered(h.p, h.n, h.v, h.s, gatherFromCache(h.p, h.n, key))
      : cached(h.p, h.n, key);`,
});
