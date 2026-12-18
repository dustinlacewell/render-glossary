// Light past a capsule, by formula. No rays and no shadow map.
// It finds the closest approach between a line toward the light and the capsule's axis.
// "sharpness" is how narrow the light is: a small number gives a wide, soft edge.
// "lift" moves the edge outward, so that the middle of a very soft shadow is not fully dark.
float capsuleLight(vec3 p, vec3 toLight, vec3 a, vec3 b, float r, float sharpness, float lift) {
  vec3 ba = b - a;
  vec3 pa = p - a;
  float along = dot(pa, toLight);
  float lean = dot(toLight, ba);
  float baba = dot(ba, ba);
  float paba = dot(pa, ba);
  vec2 where = vec2(-along * baba + lean * paba, paba - along * lean) / max(baba - lean * lean, 1e-4);
  where.x = max(where.x, 1e-4);
  where.y = clamp(where.y, 0.0, 1.0);
  float gap = length((a + ba * where.y) - (p + toLight * where.x)) - r;
  float open = saturate(sharpness * gap / where.x + lift);
  return open * open * (3.0 - 2.0 * open);
}
