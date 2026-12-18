// Shadows from rays traced toward the light. Include after a scene.

// A direction inside a cone around an axis. tanHalf is the tangent of half the cone's angle.
vec3 coneDirection(vec3 axis, float tanHalf, vec2 xi) {
  mat3 frame = basisFrom(axis);
  float r = sqrt(xi.x) * tanHalf;
  float phi = 2.0 * PI * xi.y;
  return normalize(axis + frame[0] * (r * cos(phi)) + frame[1] * (r * sin(phi)));
}

// One ray toward the light: 1 if it gets there, 0 if anything is in the way.
float rayShadow(vec3 p, vec3 n, vec3 toLight) {
  int id;
  return trace(p + n * 0.01, toLight, id) < 0.0 ? 1.0 : 0.0;
}

// One ray toward a random point on a light that has a size. Averaged over frames, this is the exact soft shadow.
float areaShadow(vec3 p, vec3 n, vec3 toLight, float lightTan, vec2 xi) {
  return rayShadow(p, n, coneDirection(toLight, lightTan, xi));
}
