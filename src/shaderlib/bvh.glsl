#include "analytic"
// A tree of boxes over a set of balls, and the walk of a ray through it.
// The tree is a full binary tree kept in two textures, one texel for each node. Node 1 is the root.
// Node k has children 2k and 2k + 1. The last BVH_COUNT nodes are leaves with one ball each.
// "lo" holds the low corner of each node's box, and for a leaf the number of its ball in alpha.
// "hi" holds the high corner. Define BVH_COUNT and vec4 ballAt(int i) first.

struct Found {
  // Distance to the nearest ball, or -1.
  float t;
  int ball;
  // How many boxes and how many balls the ray was tested against.
  float boxTests;
  float ballTests;
};

// The distances at which a ray crosses a box: x going in, y going out. A miss has x > y.
vec2 boxCross(vec3 ro, vec3 rd, vec3 lo, vec3 hi) {
  vec3 a = (lo - ro) / rd;
  vec3 b = (hi - ro) / rd;
  vec3 enter = min(a, b);
  vec3 leave = max(a, b);
  return vec2(max(max(enter.x, enter.y), enter.z), min(min(leave.x, leave.y), leave.z));
}

// Every ball tested in turn. This is what a ray costs with no tree.
Found testAll(vec3 ro, vec3 rd) {
  Found f = Found(-1.0, -1, 0.0, 0.0);
  for (int i = 0; i < BVH_COUNT; i++) {
    vec4 ball = ballAt(i);
    float t = ballHit(ro, rd, ball.xyz, ball.w);
    f.ballTests += 1.0;
    if (t > 0.0 && (f.t < 0.0 || t < f.t)) {
      f.t = t;
      f.ball = i;
    }
  }
  return f;
}

// The walk. A ray that misses a box skips everything inside it. Of two boxes the nearer is entered
// first, so a hit found there can rule the farther one out.
Found walkTree(sampler2D lo, sampler2D hi, vec3 ro, vec3 rd) {
  Found f = Found(-1.0, -1, 0.0, 0.0);
  int nodes[24];
  float enters[24];
  int top = 0;
  nodes[0] = 1;
  enters[0] = 0.0;
  top = 1;
  float best = 1e9;
  for (int step = 0; step < 4 * BVH_COUNT; step++) {
    if (top == 0) break;
    top--;
    int k = nodes[top];
    if (enters[top] > best) continue;
    if (k >= BVH_COUNT) {
      int ball = int(texelFetch(lo, ivec2(k, 0), 0).a);
      vec4 shape = ballAt(ball);
      float t = ballHit(ro, rd, shape.xyz, shape.w);
      f.ballTests += 1.0;
      if (t > 0.0 && t < best) {
        best = t;
        f.t = t;
        f.ball = ball;
      }
      continue;
    }
    vec2 left = boxCross(ro, rd, texelFetch(lo, ivec2(2 * k, 0), 0).xyz, texelFetch(hi, ivec2(2 * k, 0), 0).xyz);
    vec2 right = boxCross(ro, rd, texelFetch(lo, ivec2(2 * k + 1, 0), 0).xyz, texelFetch(hi, ivec2(2 * k + 1, 0), 0).xyz);
    f.boxTests += 2.0;
    bool leftHit = left.x <= left.y && left.y > 0.0 && left.x < best;
    bool rightHit = right.x <= right.y && right.y > 0.0 && right.x < best;
    bool leftFirst = left.x < right.x;
    // The farther box goes on the stack first, so the nearer one comes off it first.
    if (leftFirst ? rightHit : leftHit) {
      nodes[top] = leftFirst ? 2 * k + 1 : 2 * k;
      enters[top] = leftFirst ? right.x : left.x;
      top++;
    }
    if (leftFirst ? leftHit : rightHit) {
      nodes[top] = leftFirst ? 2 * k : 2 * k + 1;
      enters[top] = leftFirst ? left.x : right.x;
      top++;
    }
  }
  return f;
}

// 1 where a ray passes an edge of a box nearer than "limit", else 0. For drawing a box as a wire frame.
float boxWire(vec3 ro, vec3 rd, vec3 lo, vec3 hi, float limit) {
  vec2 span = boxCross(ro, rd, lo, hi);
  if (span.x > span.y || span.y < 0.0) return 0.0;
  vec3 centre = 0.5 * (lo + hi);
  vec3 size = 0.5 * (hi - lo);
  float wire = 0.0;
  for (int side = 0; side < 2; side++) {
    float t = side == 0 ? span.x : span.y;
    if (t < 0.0 || t > limit) continue;
    // On a face one coordinate is at the box's limit. On an edge two are.
    vec3 fromEdge = (size - abs(ro + rd * t - centre)) / (0.0035 * t);
    float second = fromEdge.x + fromEdge.y + fromEdge.z - max(fromEdge.x, max(fromEdge.y, fromEdge.z)) - min(fromEdge.x, min(fromEdge.y, fromEdge.z));
    wire = max(wire, 1.0 - smoothstep(0.6, 1.2, second));
  }
  return wire;
}

// The wire frames of all the boxes at one level of the tree. Level 0 is the root.
float levelWires(sampler2D lo, sampler2D hi, vec3 ro, vec3 rd, int level, float limit) {
  int first = 1 << level;
  float wire = 0.0;
  for (int i = 0; i < BVH_COUNT; i++) {
    if (i >= first) break;
    wire = max(wire, boxWire(ro, rd, texelFetch(lo, ivec2(first + i, 0), 0).xyz, texelFetch(hi, ivec2(first + i, 0), 0).xyz, limit));
  }
  return wire;
}
