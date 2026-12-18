/** GLSL shared by the demos that trace a field of balls through a tree of boxes. */

/** Sixty-four balls scattered over a floor. `restPoint` is where ball i starts. */
export const FIELD_BALLS = `
#define BVH_COUNT 64
const vec3 FIELD_MIN = vec3(-6.0, 0.0, -5.0);
const vec3 FIELD_SIZE = vec3(12.0, 4.0, 10.0);
vec3 restPoint(int i) {
  float f = float(i);
  vec3 h = vec3(hash22(vec2(f, 7.0)), hash12(vec2(f, 3.0)));
  return vec3((h.x - 0.5) * 9.0, 0.4 + 1.9 * h.z * h.z, (h.y - 0.5) * 7.0);
}
float ballSize(int i) { return 0.2 + 0.2 * hash12(vec2(float(i), 11.0)); }`;

/**
 * The picture of what a ray found: a coloured ball or the floor, in sunlight, with the shadows of
 * the balls. Include after "bvh". "depth" gets the distance to what the ray met.
 */
export const FIELD_PICTURE = `
const vec3 FIELD_SUN = normalize(vec3(0.45, 0.8, 0.4));

vec3 ballColour(int i) { return 0.3 + 0.6 * vec3(hash22(vec2(float(i), 1.0)), hash12(vec2(float(i), 5.0))); }

vec3 fieldPicture(vec3 ro, vec3 rd, Found f, out float depth) {
  float floorAt = rd.y < -1e-4 ? -ro.y / rd.y : -1.0;
  bool onBall = f.t > 0.0 && (floorAt < 0.0 || f.t < floorAt);
  depth = onBall ? f.t : floorAt;
  if (depth < 0.0) {
    depth = 1e9;
    return mix(vec3(0.5, 0.6, 0.78), vec3(0.2, 0.35, 0.7), max(rd.y, 0.0));
  }
  vec3 p = ro + rd * depth;
  vec3 n = vec3(0.0, 1.0, 0.0);
  vec3 colour = vec3(0.6, 0.6, 0.58);
  if (onBall) {
    n = normalize(p - ballAt(f.ball).xyz);
    colour = ballColour(f.ball);
  }
  float lit = testAll(p + n * 1e-3, FIELD_SUN).t > 0.0 ? 0.0 : max(dot(n, FIELD_SUN), 0.0);
  return colour * (2.6 * lit / PI + vec3(0.12, 0.15, 0.2) * (0.6 + 0.4 * n.y));
}`;
