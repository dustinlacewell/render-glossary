#include "common"
// Exact ray hits on simple shapes, and what those shapes are made of.
// A scene built from these has no distance field. It is traced the way a ray tracer traces triangles.

// Where a ray met a shape. t is the distance along the ray, and is below 0 for a miss.
// n points out of the shape, whichever side the ray came from.
struct Hit {
  float t;
  vec3 n;
  int id;
};

const Hit NO_HIT = Hit(-1.0, vec3(0.0), -1);
// A hit nearer than this is the surface the ray has just left.
const float SKIN = 1e-4;

// The nearer of two hits.
Hit nearer(Hit a, Hit b) {
  if (b.t > 0.0 && (a.t < 0.0 || b.t < a.t)) return b;
  return a;
}

// Distance along a ray to the front of a ball, or -1.
float ballHit(vec3 ro, vec3 rd, vec3 centre, float radius) {
  vec3 oc = ro - centre;
  float b = dot(oc, rd);
  float h = b * b - dot(oc, oc) + radius * radius;
  if (h < 0.0) return -1.0;
  float t = -b - sqrt(h);
  return t > 0.0 ? t : -1.0;
}

// A ball. A ray that starts inside it meets the far side.
Hit hitBall(vec3 ro, vec3 rd, vec3 centre, float radius, int id) {
  vec3 oc = ro - centre;
  float b = dot(oc, rd);
  float h = b * b - dot(oc, oc) + radius * radius;
  if (h < 0.0) return NO_HIT;
  h = sqrt(h);
  float t = -b - h > SKIN ? -b - h : -b + h;
  if (t < SKIN) return NO_HIT;
  return Hit(t, (ro + rd * t - centre) / radius, id);
}

// The two distances at which a ray crosses a box: x going in, y going out. No crossing if x > y.
vec2 boxSpan(vec3 ro, vec3 rd, vec3 centre, vec3 size, out vec3 nIn, out vec3 nOut) {
  vec3 m = 1.0 / rd;
  vec3 k = abs(m) * size;
  vec3 t1 = -m * (ro - centre) - k;
  vec3 t2 = -m * (ro - centre) + k;
  nIn = -sign(rd) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz);
  nOut = sign(rd) * step(t2.xyz, t2.yzx) * step(t2.xyz, t2.zxy);
  return vec2(max(max(t1.x, t1.y), t1.z), min(min(t2.x, t2.y), t2.z));
}

// A box. "size" is half its width, height and depth. A ray that starts inside it meets the far wall.
Hit hitBox(vec3 ro, vec3 rd, vec3 centre, vec3 size, int id) {
  vec3 nIn;
  vec3 nOut;
  vec2 span = boxSpan(ro, rd, centre, size, nIn, nOut);
  if (span.x > span.y || span.y < SKIN) return NO_HIT;
  if (span.x > SKIN) return Hit(span.x, nIn, id);
  return Hit(span.y, nOut, id);
}

// A room: the inside of a box. A ray from outside passes through the wall that faces +z,
// so that a camera in front of the room can look in.
Hit hitRoom(vec3 ro, vec3 rd, vec3 centre, vec3 size, int id) {
  vec3 nIn;
  vec3 nOut;
  vec2 span = boxSpan(ro, rd, centre, size, nIn, nOut);
  if (span.x > span.y || span.y < SKIN) return NO_HIT;
  if (span.x > SKIN && nIn.z < 0.5) return Hit(span.x, nIn, id);
  return Hit(span.y, nOut, id);
}

// A flat floor at height y, seen from above.
Hit hitFloor(vec3 ro, vec3 rd, float y, int id) {
  if (rd.y > -1e-5) return NO_HIT;
  float t = (y - ro.y) / rd.y;
  if (t < SKIN) return NO_HIT;
  return Hit(t, vec3(0.0, 1.0, 0.0), id);
}

// A flat card: a rectangle with centre c and half edges u and v. "at" gets where the ray met it, from -1 to 1 along each edge.
Hit hitCard(vec3 ro, vec3 rd, vec3 c, vec3 u, vec3 v, int id, out vec2 at) {
  vec3 n = normalize(cross(u, v));
  float facing = dot(rd, n);
  at = vec2(0.0);
  if (abs(facing) < 1e-5) return NO_HIT;
  float t = dot(c - ro, n) / facing;
  if (t < SKIN) return NO_HIT;
  vec3 p = ro + rd * t - c;
  at = vec2(dot(p, u) / dot(u, u), dot(p, v) / dot(v, v));
  if (abs(at.x) > 1.0 || abs(at.y) > 1.0) return NO_HIT;
  return Hit(t, n, id);
}

// What a shape is made of. A lamp glows with "colour" and reflects nothing.
// Glass lets light through and tints it by "colour" for each metre it travels inside.
const int MATTE = 0;
const int MIRROR = 1;
const int GLASS = 2;
const int LAMP = 3;

struct Matter {
  int kind;
  vec3 colour;
  // A mirror with roughness above 0 gives a blurred reflection.
  float rough;
};

// The normal on the side the ray came from.
vec3 faceRay(Hit h, vec3 rd) { return dot(h.n, rd) > 0.0 ? -h.n : h.n; }

// A chequered floor: 1 on one set of squares, 0 on the other.
float chequer(vec3 p, float size) { return mod(floor(p.x / size) + floor(p.z / size), 2.0); }
