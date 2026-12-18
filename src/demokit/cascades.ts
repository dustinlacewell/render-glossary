/** GLSL shared by the demos that split the sun's shadow into four cascades along the road. */

/** Each cascade is a square of ground ahead of the camera. Each one is about 2.5 times wider than the last. */
export const CASCADE_REACH = `
float cascadeReach(int tile) {
  return tile == 0 ? 3.0 : tile == 1 ? 8.0 : tile == 2 ? 20.0 : 50.0;
}`;

/** The body of lightView: the tile's square, centred ahead of the camera. */
export const CASCADE_VIEW = `
  vec3 eye = camPos();
  vec3 ahead = normalize(vec3(camBasis()[2].x, 0.0, camBasis()[2].z));
  float reach = cascadeReach(tile);
  return sunView(vec3(eye.x, 0.0, eye.z) + ahead * reach * 0.8, reach, 90.0);`;

/** Each cascade is stored in a quarter of the texture. */
export const CASCADE_HELPERS = `
const float CASCADE_SIZE = 256.0;
const int LAST_CASCADE = 3;

// How far inside a cascade's square a point is: 1 at the middle, 0 at the border.
float insideCascade(int tile, vec3 p) {
  vec3 l = toLight(lightView(tile), p);
  vec2 fromEdge = min(l.xy, 1.0 - l.xy);
  return min(fromEdge.x, fromEdge.y) * 2.0;
}

// The smallest cascade that holds the point, which is the sharpest one.
int cascadeFor(vec3 p) {
  for (int tile = 0; tile < LAST_CASCADE; tile++) {
    if (insideCascade(tile, p) > 0.0) return tile;
  }
  return LAST_CASCADE;
}

float cascadeShadow(int tile, vec3 p, vec3 n) {
  // A texel of a wide cascade is large, so its bias has to be large too.
  float texel = 2.0 * cascadeReach(tile) / CASCADE_SIZE;
  return shadowPCF(tile, p + n * texel * 1.5, texel * 1.5, CASCADE_SIZE, 1);
}

vec3 cascadeTint(int tile) {
  return tile == 0 ? vec3(1.0, 0.45, 0.4) : tile == 1 ? vec3(0.5, 1.0, 0.5) : tile == 2 ? vec3(0.5, 0.6, 1.0) : vec3(1.0, 0.9, 0.4);
}`;
