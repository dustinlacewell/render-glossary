// A reflection probe stores what one point sees in every direction.
// Here a lookup traces the scene from the probe point, which gives the same picture as a stored cubemap.
// Include this after a scene.
vec3 probeLookup(vec3 probe, vec3 dir) { return radiance(probe, dir); }

// Parallax correction with a box: find where the reflected ray leaves the box,
// then look up the direction from the probe to that point.
vec3 boxProject(vec3 p, vec3 r, vec3 probe, vec3 boxMin, vec3 boxMax) {
  vec3 exits = (mix(boxMin, boxMax, step(0.0, r)) - p) / (r + vec3(1e-6));
  float t = min(min(exits.x, exits.y), exits.z);
  return normalize(p + r * t - probe);
}

// The same correction with a sphere.
vec3 sphereProject(vec3 p, vec3 r, vec3 probe, vec3 center, float radius) {
  vec3 o = p - center;
  float b = dot(o, r);
  float t = -b + sqrt(max(b * b - dot(o, o) + radius * radius, 0.0));
  return normalize(p + r * t - probe);
}
