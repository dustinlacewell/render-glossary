import { bounceDemo } from '../../demokit/bounce.ts';

export default bounceDemo({
  scene: 'scenes/alley',
  defines: '#define BOUNCE_RAYS 4',
  includes: ['patches'],
  camera: {
    target: [0, 0.7, 0.2],
    distance: 7,
    focal: 2.2,
    yaw: 0,
    pitch: 0.35,
    yawRange: [-0.35, 0.35],
    pitchRange: [0.1, 1.0],
  },
  compare: { control: 'view', off: 0 },
  controls: [
    { kind: 'choice', id: 'view', label: 'Show', options: ['The surfels', 'Lit by the surfels'], value: 1 },
    { kind: 'slider', id: 'size', label: 'Space between surfels in metres', min: 0.15, max: 0.6, step: 0.05, value: 0.3 },
  ],
  helpers: `
// The surfel of one square of surface: a disc near the middle of the square.
// Each disc is moved a little, so that the discs do not sit in rows.
vec3 surfelOf(vec3 p, vec3 n, float size) {
  vec3 c = squareCentre(p, n, size);
  vec2 j = hash22(squareKey(c, n, size)) - 0.5;
  vec3 across = acrossAxes(n);
  return ontoSurface(c + vec3(j.x, across.x > 0.5 ? j.y : j.x, j.y) * across * 0.4 * size);
}

// One of the four surfels around p, picked by how much of p its disc covers. "cover" gets that amount.
// Where no disc reaches, the nearest surfel stands in and "cover" is 0.
vec3 pickSurfel(vec3 p, vec3 n, float size, bool lit, float pick, out float cover) {
  vec3 across = acrossAxes(n);
  vec3 found[4];
  float weights[4];
  float total = 0.0;
  int nearest = 0;
  float nearestGap = 1e9;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1), float(i >> 1)) - 0.5;
    vec3 s = surfelOf(p + vec3(o.x, across.x > 0.5 ? o.y : o.x, o.y) * across * size, n, size);
    float gap = distance(p, s);
    // For lighting a disc reaches a little past its square, so that the blend has no gaps.
    // For the picture of the discs it is drawn smaller, so that each one can be told apart.
    float w = max(1.0 - gap / ((lit ? 1.1 : 0.62) * size), 0.0);
    found[i] = s;
    weights[i] = w * w;
    total += w * w;
    if (gap < nearestGap) {
      nearestGap = gap;
      nearest = i;
    }
  }
  cover = weights[nearest];
  if (total < 1e-6 || !lit) return found[nearest];
  float mark = pick * total;
  for (int i = 0; i < 4; i++) {
    mark -= weights[i];
    if (mark <= 0.0) return found[i];
  }
  return found[3];
}`,
  shade: `
    float cover;
    vec3 s = pickSurfel(h.p, h.n, u_size, u_view > 0.5, rand2(key, u_frame).x, cover);
    vec3 sn = normalAt(s);
    vec2 name = squareKey(s, sn, u_size);
    if (u_view > 0.5) {
      // Each surfel gathers bounced light for itself. A pixel blends the surfels whose discs cover it.
      col = shadeGathered(h.p, h.n, h.v, h.s, gatheredLight(s, sn, 2, key));
    } else {
      // A different colour for each disc. The dark gaps are places that no disc covers.
      vec3 tint = 0.25 + 0.75 * vec3(hash22(name), hash12(name + 3.1));
      col = cover > 0.0 ? tint * (0.45 + 0.55 * sqrt(cover)) : vec3(0.03);
    }`,
  output: 'fragColor = vec4(col, u_view > 0.5 || !h.hit ? 1.0 : 0.0);',
});
