// Spherical harmonics up to the third band: nine functions of direction.
// Nine numbers per colour then stand for a whole sphere of light, with the fine detail left out.

// Basis function k, from 0 to 8, for a unit direction.
float shBasis(int k, vec3 d) {
  if (k == 0) return 0.282095;
  if (k == 1) return 0.488603 * d.y;
  if (k == 2) return 0.488603 * d.z;
  if (k == 3) return 0.488603 * d.x;
  if (k == 4) return 1.092548 * d.x * d.y;
  if (k == 5) return 1.092548 * d.y * d.z;
  if (k == 6) return 0.315392 * (3.0 * d.z * d.z - 1.0);
  if (k == 7) return 1.092548 * d.x * d.z;
  return 0.546274 * (d.x * d.x - d.y * d.y);
}

// What a matte surface does to each band: it gathers light over a whole hemisphere, which is a blur.
float shCosine(int k) { return k == 0 ? PI : k < 4 ? 2.0 * PI / 3.0 : PI / 4.0; }

// How many functions the first 1, 2 or 3 bands hold.
int shCount(int bands) { return bands * bands; }

// A direction on the sphere: point i of n, spread evenly, then turned by two random numbers.
vec3 sphereDirection(int i, int n, vec2 turn) {
  float y = 1.0 - 2.0 * fract((float(i) + 0.5) / float(n) + turn.y);
  float r = sqrt(max(1.0 - y * y, 0.0));
  float phi = float(i) * 2.39996323 + turn.x * 2.0 * PI;
  return vec3(r * cos(phi), y, r * sin(phi));
}
