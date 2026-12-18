// A brick material for a flat wall that faces +z. It supplies what texture maps would:
// a colour, a normal, and an occlusion value. The wall's geometry stays flat.
struct Brick {
  vec3 albedo;
  vec3 normal;
  // 1 on the open face of a brick. Low in the mortar joints and along the brick edges.
  float occlusion;
};

Brick brickAt(vec3 p) {
  const vec2 SIZE = vec2(0.5, 0.2);
  const float JOINT = 0.022;
  float row = floor(p.y / SIZE.y);
  vec2 q = vec2(p.x + 0.5 * SIZE.x * mod(row, 2.0), p.y);
  vec2 cell = fract(q / SIZE) - 0.5;
  vec2 toEdge = (0.5 - abs(cell)) * SIZE;
  float edge = min(toEdge.x, toEdge.y);
  // The brick face slopes down into the joint. The normal leans toward the nearest edge.
  vec2 toward = toEdge.x < toEdge.y ? vec2(sign(cell.x), 0.0) : vec2(0.0, sign(cell.y));
  float slope = 1.0 - smoothstep(JOINT * 0.4, JOINT * 1.6, edge);
  float mortar = 1.0 - smoothstep(JOINT * 0.5, JOINT, edge);
  vec2 id = floor(q / SIZE);
  vec3 clay = vec3(0.62, 0.28, 0.2) * (0.8 + 0.4 * hash12(id));
  Brick b;
  b.albedo = mix(clay, vec3(0.62, 0.6, 0.56), mortar);
  b.normal = normalize(vec3(toward * slope * 1.1, 1.0));
  b.occlusion = mix(0.25, 1.0, smoothstep(0.0, JOINT * 2.6, edge));
  return b;
}
