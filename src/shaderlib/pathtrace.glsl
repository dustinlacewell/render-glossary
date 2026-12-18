#include "brdf"
// A path tracer for a scene of exact shapes. Include after a scene that defines:
//   Hit intersect(vec3 ro, vec3 rd)              the nearest shape on a ray
//   Matter matterOf(int id, vec3 p)              what that shape is made of at p
//   vec3 missLight(vec3 rd)                      the light of a ray that meets nothing
//   vec3 directLight(vec3 p, vec3 n, vec2 xi)    light from the lamps the scene knows of, found with a ray toward them
// Each call follows one path. The runner averages the frames.

// How much denser glass is than air, for the bend of a ray. A demo may set it first.
#ifndef GLASS_INDEX
#define GLASS_INDEX 1.5
#endif

const int MOST_BOUNCES = 12;

struct PathOptions {
  // The most surfaces a path may leave.
  int bounces;
  // At a matte surface, send one more ray toward the lamps. Without this a path lights a matte
  // surface only when its next random ray lands on a lamp by chance.
  bool findLamps;
  // Aim that ray at the middle of each lamp, as if the lamp were a point. Shadows then have hard edges.
  bool pointLamps;
  // Let a path go on from a matte surface in a random direction. Without this, matte surfaces get
  // lamp light only, and only mirrors and glass send the path on. That is classic ray tracing.
  bool bounceMatte;
  // A flat light added where a path stops at a matte surface. It stands in for the bounces not followed.
  vec3 fill;
  // End dim paths early at random, and make the ones that survive count for more.
  bool roulette;
  // The most light one path may return. Zero for no limit.
  float most;
};

// The random pair for one choice on a path: choice "which" of bounce "bounce", in sample "number".
// Each choice has its own even sequence over the samples.
vec2 pathRandom(vec2 key, float number, int bounce, int which) {
  return evenPair(hash22(key + float(bounce) * 17.3 + float(which) * 5.9), number);
}

// Light from one glowing ball onto a matte point. One ray goes toward a random point of the
// ball's disc as the point sees it. The result is the mean light over the directions the point faces.
vec3 ballDirect(vec3 p, vec3 n, vec4 ball, vec2 xi) {
  vec3 toward = ball.xyz - p;
  float cosEdge = sqrt(max(1.0 - ball.w * ball.w / dot(toward, toward), 0.0));
  vec3 dir = coneToward(normalize(toward), cosEdge, xi);
  float slant = dot(n, dir);
  if (slant <= 0.0) return vec3(0.0);
  Hit h = intersect(p + n * 1e-3, dir);
  if (h.t < 0.0) return vec3(0.0);
  Matter m = matterOf(h.id, p + dir * h.t);
  if (m.kind != LAMP) return vec3(0.0);
  return m.colour * slant * 2.0 * (1.0 - cosEdge);
}

// The share of light that glass reflects, for the cosine of the angle on the air side.
float glassMirror(float cosine) { return 0.04 + 0.96 * pow(1.0 - saturate(cosine), 5.0); }

// The light that arrives along one ray. "met" gets how many surfaces the path met.
vec3 pathLight(vec3 ro, vec3 rd, PathOptions o, vec2 key, float number, out float met) {
  vec3 light = vec3(0.0);
  vec3 weight = vec3(1.0);
  // Colour of what the ray is travelling through. White is air.
  vec3 medium = vec3(1.0);
  // A lamp met by chance counts unless the last surface already sent a ray to the lamps.
  bool lampsCount = true;
  met = 0.0;
  for (int b = 0; b <= MOST_BOUNCES; b++) {
    Hit h = intersect(ro, rd);
    if (h.t < 0.0) {
      light += weight * missLight(rd);
      break;
    }
    met += 1.0;
    vec3 p = ro + rd * h.t;
    Matter m = matterOf(h.id, p);
    weight *= pow(medium, vec3(h.t));
    if (m.kind == LAMP) {
      if (lampsCount) light += weight * m.colour;
      break;
    }
    vec3 n = faceRay(h, rd);
    vec2 xi = pathRandom(key, number, b, 0);
    bool last = b >= o.bounces;
    if (m.kind == MATTE) {
      if (o.findLamps) light += weight * m.colour * directLight(p, n, o.pointLamps ? vec2(0.0) : pathRandom(key, number, b, 1));
      if (!o.bounceMatte) light += weight * m.colour * o.fill;
      if (!o.bounceMatte || last) break;
      weight *= m.colour;
      rd = cosineDirection(n, xi);
      ro = p + n * 1e-3;
      lampsCount = !o.findLamps;
    } else if (last) {
      break;
    } else if (m.kind == MIRROR) {
      weight *= m.colour;
      rd = m.rough > 0.0 ? sampleReflection(-rd, n, m.rough, xi) : reflect(rd, n);
      ro = p + n * 1e-3;
      lampsCount = true;
    } else {
      bool leaving = dot(h.n, rd) > 0.0;
      float ratio = leaving ? GLASS_INDEX : 1.0 / GLASS_INDEX;
      float cosIn = -dot(rd, n);
      float k = 1.0 - ratio * ratio * (1.0 - cosIn * cosIn);
      // k below 0: the ray cannot leave the glass at this angle, and all of it reflects.
      float mirror = k < 0.0 ? 1.0 : glassMirror(leaving ? sqrt(k) : cosIn);
      if (xi.x < mirror) {
        rd = reflect(rd, n);
        ro = p + n * 1e-3;
      } else {
        rd = refract(rd, n, ratio);
        ro = p - n * 1e-3;
        medium = leaving ? vec3(1.0) : m.colour;
      }
      lampsCount = true;
    }
    if (o.roulette && b >= 1) {
      float keep = clamp(max(weight.r, max(weight.g, weight.b)), 0.05, 1.0);
      if (pathRandom(key, number, b, 2).x > keep) break;
      weight /= keep;
    }
  }
  if (o.most > 0.0) light *= min(1.0, o.most / max(max(light.r, max(light.g, light.b)), 1e-6));
  return light;
}

vec3 pathLight(vec3 ro, vec3 rd, PathOptions o, vec2 key, float number) {
  float met;
  return pathLight(ro, rd, o, key, number, met);
}
