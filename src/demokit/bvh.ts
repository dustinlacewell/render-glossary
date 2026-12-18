import type { PassSpec } from '../demos/types.ts';

/** What the passes that build a tree of boxes need. Every string is GLSL. */
export interface TreeOptions {
  /**
   * Lines that define BVH_COUNT (a power of two), `vec4 ballAt(int i)`, and the box that holds all the
   * balls as FIELD_MIN and FIELD_SIZE.
   */
  balls: string;
  /** An expression for the point that ball `i` is sorted by. The tree is built from that order. */
  sortBy: string;
  /** Added to the target names, so that one demo can hold two trees. */
  name?: string;
}

/** The targets a pass must read to walk a tree: the low and the high corner of every node's box. */
export const treeTargets = (name = ''): [string, string] => [`treeLo${name}`, `treeHi${name}`];

/**
 * Sorts the balls along a curve that fills space, so that balls close in the order are close in
 * space. Texel s gets the number of the ball in place s.
 */
const orderPass = ({ balls, sortBy, name = '' }: TreeOptions): PassSpec => ({
  target: `treeOrder${name}`,
  fragment: `#include "common"
${balls}
// Three numbers of ten bits each, woven into one. Points with close codes are close in space.
uint spread(uint v) {
  v = (v * 0x00010001u) & 0xFF0000FFu;
  v = (v * 0x00000101u) & 0x0F00F00Fu;
  v = (v * 0x00000011u) & 0xC30C30C3u;
  v = (v * 0x00000005u) & 0x49249249u;
  return v;
}
uint codeOf(vec3 p) {
  uvec3 cell = uvec3(clamp((p - FIELD_MIN) / FIELD_SIZE, 0.0, 1.0) * 1023.0);
  return spread(cell.x) | (spread(cell.y) << 1) | (spread(cell.z) << 2);
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  fragColor = vec4(0.0);
  if (at.y > 0 || at.x >= BVH_COUNT) return;
  uint codes[BVH_COUNT];
  for (int i = 0; i < BVH_COUNT; i++) codes[i] = codeOf(${sortBy});
  for (int i = 0; i < BVH_COUNT; i++) {
    int before = 0;
    for (int j = 0; j < BVH_COUNT; j++) {
      if (codes[j] < codes[i] || (codes[j] == codes[i] && j < i)) before++;
    }
    if (before == at.x) {
      fragColor = vec4(float(i));
      return;
    }
  }
}`,
});

/**
 * Gives every node its box. A leaf's box holds one ball. Every other node's box holds all the balls
 * under it: half of the sorted order, then a quarter, and so on.
 */
const boxPass = ({ balls, name = '' }: TreeOptions): PassSpec => ({
  inputs: [`treeOrder${name}`],
  target: treeTargets(name),
  fragment: `#include "common"
${balls}
void main() {
  int k = int(gl_FragCoord.x);
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  if (int(gl_FragCoord.y) > 0 || k < 1 || k >= 2 * BVH_COUNT) return;
  int first = k;
  int count = 1;
  for (int level = 0; level < 16; level++) {
    if (first >= BVH_COUNT) break;
    first *= 2;
    count *= 2;
  }
  vec3 lo = vec3(1e9);
  vec3 hi = vec3(-1e9);
  float ball = -1.0;
  for (int c = 0; c < BVH_COUNT; c++) {
    if (c >= count) break;
    ball = texelFetch(u_treeOrder${name}, ivec2(first - BVH_COUNT + c, 0), 0).r;
    vec4 shape = ballAt(int(ball));
    lo = min(lo, shape.xyz - shape.w);
    hi = max(hi, shape.xyz + shape.w);
  }
  fragColor = vec4(lo, ball);
  fragColor1 = vec4(hi, 0.0);
}`,
});

/** The passes that build one tree of boxes over a set of balls. */
export const treePasses = (options: TreeOptions): PassSpec[] => [orderPass(options), boxPass(options)];
