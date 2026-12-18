// Signed distance shapes.
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdCylinder(vec3 p, float r, float h) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

float sdTorus(vec3 p, float ring, float tube) {
  return length(vec2(length(p.xz) - ring, p.y)) - tube;
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a;
  vec3 ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}

// Of two (distance, material id) pairs, the nearer one.
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

// 0 or 1 in a checkerboard.
float checker(vec2 p) {
  vec2 cell = floor(p);
  return mod(cell.x + cell.y, 2.0);
}
