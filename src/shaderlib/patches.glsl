// A surface cut into squares that are fixed in the world: lightmap texels, radiosity patches, cache entries.
// A square lies across the axis that the surface faces most. Include after a scene.

// 1 on the two axes a surface runs along, 0 on the axis it faces most.
vec3 acrossAxes(vec3 n) {
  vec3 a = abs(n);
  return a.x > a.y && a.x > a.z ? vec3(0.0, 1.0, 1.0) : a.y > a.z ? vec3(1.0, 0.0, 1.0) : vec3(1.0, 1.0, 0.0);
}

// Move a point that is near a surface onto it.
vec3 ontoSurface(vec3 p) {
  for (int i = 0; i < 2; i++) p -= normalAt(p) * map(p).x;
  return p;
}

// The centre of the square that p lies in. Squares are "size" metres wide.
vec3 squareCentre(vec3 p, vec3 n, float size) {
  vec3 snapped = (floor(p / size) + 0.5) * size;
  return ontoSurface(mix(p, snapped, acrossAxes(n)));
}

// A number pair that names the square of p. Every pixel in the square gets the same pair.
vec2 squareKey(vec3 p, vec3 n, float size) {
  vec3 across = acrossAxes(n);
  vec3 cell = floor(p / size + 0.37 * (1.0 - across));
  float side = dot(1.0 - across, vec3(101.0, 203.0, 307.0)) * sign(dot(n, 1.0 - across));
  return cell.xy + cell.z * vec2(17.0, 59.0) + side;
}

// One of the four squares around p, picked with the chance that smooth blending would give its weight.
// Averaged over frames this is the smooth blend, for the cost of one lookup.
vec3 neighbourSquare(vec3 p, vec3 n, float size, vec2 pick) {
  vec3 across = acrossAxes(n);
  vec3 r = vec3(pick.x, across.x > 0.5 ? pick.y : pick.x, pick.y);
  vec3 f = fract(p / size - 0.5);
  return p + (step(r, f) - 0.5) * size * across;
}

// 1 on the lines between squares, 0 inside them. "width" is in metres.
float squareLines(vec3 p, vec3 n, float size, float width) {
  vec3 f = fract(p / size);
  vec3 edge = min(f, 1.0 - f) * size + (1.0 - acrossAxes(n)) * 10.0;
  return 1.0 - smoothstep(0.5 * width, width, min(edge.x, min(edge.y, edge.z)));
}
