// Small maths, noise and tone mapping shared by all demos.
const float PI = 3.14159265;

float saturate(float x) { return clamp(x, 0.0, 1.0); }

// How bright a colour looks.
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

// Pair number "index" of an even sequence that starts at "first".
// Each new pair lands in the widest gap that the earlier pairs left, so few pairs already cover the square well.
vec2 evenPair(vec2 first, float index) { return fract(first + index * vec2(0.7548776662, 0.5698402910)); }

// Two random numbers for one pixel. They change each frame along that sequence.
vec2 rand2(vec2 pixel, float frame) { return evenPair(hash22(pixel), frame); }

// Pair i of the n that one frame uses for one key: a pixel, a texel, a probe.
// Code that fires n rays in a frame must use this. To add i to the two-argument rand2 instead would
// fire, in the next frame, all but one of the rays of this frame again.
vec2 rand2(vec2 key, float frame, int i, int n) { return evenPair(hash22(key), frame * float(n) + float(i)); }

// How much a blocker counts by its distance: full weight for most of the reach, then a fade to none at its end.
float reachFade(float dist, float reach) { return saturate((reach - dist) / (0.4 * reach)); }

// Columns are tangent, bitangent, normal.
mat3 basisFrom(vec3 n) {
  vec3 t = normalize(abs(n.y) < 0.99 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0)));
  return mat3(t, cross(n, t), n);
}

// A direction above the surface, drawn so that steep directions come up less often (cosine weighting).
vec3 cosineDirection(vec3 n, vec2 xi) {
  float phi = 2.0 * PI * xi.x;
  float r = sqrt(xi.y);
  return basisFrom(n) * vec3(r * cos(phi), r * sin(phi), sqrt(1.0 - xi.y));
}

// A direction inside a cone around an axis, with every direction in the cone as likely as any other.
// cosEdge is the cosine of the angle from the axis to the cone's edge.
vec3 coneToward(vec3 axis, float cosEdge, vec2 xi) {
  float cosTheta = 1.0 - xi.x * (1.0 - cosEdge);
  float sinTheta = sqrt(max(1.0 - cosTheta * cosTheta, 0.0));
  float phi = 2.0 * PI * xi.y;
  return basisFrom(axis) * vec3(sinTheta * cos(phi), sinTheta * sin(phi), cosTheta);
}

// HDR to display colour.
vec3 tonemap(vec3 c) {
  c = max(c, 0.0);
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}

// Blue to red scale for counts and masks. Input 0..1.
vec3 heat(float x) {
  x = saturate(x);
  return clamp(vec3(1.5 * x - 0.25, 1.5 - abs(3.0 * x - 1.5), 1.25 - 1.5 * x), 0.0, 1.0);
}
