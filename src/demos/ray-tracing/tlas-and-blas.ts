import { treePasses, treeTargets } from '../../demokit/bvh.ts';
import type { DemoSpec } from '../types.ts';

/** One small tree made of sixteen balls, in its own space: four for the trunk and twelve for the crown. */
const MODEL = `
#define BVH_COUNT 16
const vec3 FIELD_MIN = vec3(-1.0, 0.0, -1.0);
const vec3 FIELD_SIZE = vec3(2.0, 2.2, 2.0);
vec4 ballAt(int i) {
  if (i < 4) return vec4(0.0, 0.14 + 0.27 * float(i), 0.0, 0.15);
  float f = float(i - 4);
  float y = 1.0 - 2.0 * (f + 0.5) / 12.0;
  float r = sqrt(1.0 - y * y);
  return vec4(0.5 * r * cos(2.4 * f), 1.5 + 0.42 * y, 0.5 * r * sin(2.4 * f), 0.3);
}`;

const demo: DemoSpec = {
  camera: {
    target: [0, 0.9, 0.3],
    distance: 10,
    focal: 2.2,
    yaw: 0.3,
    pitch: 0.38,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'show', off: 0 },
  controls: [
    { kind: 'choice', id: 'show', label: 'Boxes drawn', options: ['Top level: one for each copy', 'Bottom level: inside each copy'], value: 1 },
    { kind: 'slider', id: 'move', label: 'Move one copy', min: 0, max: 1, step: 0.01, value: 0.3 },
    { kind: 'slider', id: 'level', label: 'Bottom boxes drawn at level', min: 0, max: 4, step: 1, value: 2 },
  ],
  passes: [
    // The bottom level is built once, for the model. No copy of it needs its own tree.
    ...treePasses({ balls: MODEL, sortBy: 'ballAt(i).xyz' }),
    {
      inputs: treeTargets(),
      fragment: `#include "common"
${MODEL}
#include "camera"
#include "bvh"
const int COPIES = 6;
const vec3 SUN = normalize(vec3(0.45, 0.8, 0.4));

// The top level: where each copy stands, how far it is turned, and how big it is.
// A copy is the model plus these numbers. To move a copy, only these numbers change.
vec4 copyPlace(int c) {
  float f = float(c);
  vec3 p = vec3(-4.0 + 3.1 * mod(f, 3.0) + 0.7 * hash12(vec2(f, 2.0)), 0.0, -1.6 + 3.2 * floor(f / 3.0) + 0.6 * hash12(vec2(f, 9.0)));
  if (c == 0) p += vec3(6.5, 0.0, 1.6) * u_move;
  return vec4(p, 6.28 * hash12(vec2(f, 4.0)));
}
float copySize(int c) { return 0.8 + 0.5 * hash12(vec2(float(c), 6.0)); }

vec3 turn(vec3 v, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}

// The box around a whole copy: the root box of the model, turned, scaled and moved.
void copyBox(int c, out vec3 lo, out vec3 hi) {
  vec4 place = copyPlace(c);
  vec3 rootLo = texelFetch(u_treeLo, ivec2(1, 0), 0).xyz;
  vec3 rootHi = texelFetch(u_treeHi, ivec2(1, 0), 0).xyz;
  vec3 centre = place.xyz + turn(0.5 * (rootLo + rootHi), place.w) * copySize(c);
  vec3 size = 0.5 * (rootHi - rootLo) * copySize(c);
  vec3 spread = vec3(abs(cos(place.w)) * size.x + abs(sin(place.w)) * size.z, size.y, abs(sin(place.w)) * size.x + abs(cos(place.w)) * size.z);
  lo = centre - spread;
  hi = centre + spread;
}

// A ray in the space of the model. Distances along it are in model units.
void intoModel(int c, vec3 ro, vec3 rd, out vec3 mo, out vec3 md) {
  vec4 place = copyPlace(c);
  mo = turn(ro - place.xyz, -place.w) / copySize(c);
  md = turn(rd, -place.w);
}

// The two-level walk: first the boxes of the copies, then the model's own tree inside each one the ray enters.
float traceCopies(vec3 ro, vec3 rd, out int copy, out int ball) {
  float best = -1.0;
  copy = -1;
  ball = -1;
  for (int c = 0; c < COPIES; c++) {
    vec3 lo;
    vec3 hi;
    copyBox(c, lo, hi);
    vec2 span = boxCross(ro, rd, lo, hi);
    if (span.x > span.y || span.y < 0.0 || (best > 0.0 && span.x > best)) continue;
    vec3 mo;
    vec3 md;
    intoModel(c, ro, rd, mo, md);
    Found f = walkTree(u_treeLo, u_treeHi, mo, md);
    float t = f.t * copySize(c);
    if (f.t > 0.0 && (best < 0.0 || t < best)) {
      best = t;
      copy = c;
      ball = f.ball;
    }
  }
  return best;
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  int copy;
  int ball;
  float t = traceCopies(ro, rd, copy, ball);
  float floorAt = rd.y < -1e-4 ? -ro.y / rd.y : -1.0;
  bool onModel = t > 0.0 && (floorAt < 0.0 || t < floorAt);
  float depth = onModel ? t : floorAt;
  vec3 col = mix(vec3(0.5, 0.6, 0.78), vec3(0.2, 0.35, 0.7), max(rd.y, 0.0));
  if (depth > 0.0) {
    vec3 p = ro + rd * depth;
    vec3 n = vec3(0.0, 1.0, 0.0);
    vec3 colour = vec3(0.6, 0.6, 0.58);
    if (onModel) {
      vec4 place = copyPlace(copy);
      n = normalize(p - (place.xyz + turn(ballAt(ball).xyz, place.w) * copySize(copy)));
      colour = ball < 4 ? vec3(0.4, 0.28, 0.18) : vec3(0.25, 0.55, 0.22);
    }
    int shadeCopy;
    int shadeBall;
    float lit = traceCopies(p + n * 1e-3, SUN, shadeCopy, shadeBall) > 0.0 ? 0.0 : max(dot(n, SUN), 0.0);
    col = colour * (2.6 * lit / PI + vec3(0.12, 0.15, 0.2) * (0.6 + 0.4 * n.y));
  } else {
    depth = 1e9;
  }
  for (int c = 0; c < COPIES; c++) {
    vec3 lo;
    vec3 hi;
    copyBox(c, lo, hi);
    col = mix(col, vec3(2.4, 1.3, 0.2), boxWire(ro, rd, lo, hi, depth));
    if (u_show > 0.5) {
      // The same small set of boxes is drawn in every copy, carried along by the copy's place and turn.
      vec3 mo;
      vec3 md;
      intoModel(c, ro, rd, mo, md);
      col = mix(col, vec3(0.3, 1.6, 2.2), levelWires(u_treeLo, u_treeHi, mo, md, int(u_level), depth / copySize(c)));
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
