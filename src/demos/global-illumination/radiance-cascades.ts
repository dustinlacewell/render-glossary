import type { DemoSpec, PassSpec } from '../types.ts';

/** A flat world seen from above, measured in pixels: three lamps and four walls. */
const WORLD = `
#include "common"
float boxDistance(vec2 p, vec2 centre, vec2 size) {
  vec2 d = abs(p - centre) - size;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// rgb is the light that the nearest shape gives off. A wall gives off none. a is the distance to that shape.
vec4 world(vec2 p) {
  vec4 best = vec4(4.5, 2.6, 0.7, length(p - vec2(230.0, 380.0)) - 26.0);
  float d = boxDistance(p, vec2(780.0, 130.0), vec2(70.0, 7.0));
  if (d < best.a) best = vec4(0.4, 2.2, 3.4, d);
  d = length(p - vec2(600.0, 440.0)) - 14.0;
  if (d < best.a) best = vec4(3.6, 0.5, 2.4, d);
  d = boxDistance(p, vec2(420.0, 330.0), vec2(9.0, 110.0));
  d = min(d, boxDistance(p, vec2(660.0, 290.0), vec2(120.0, 8.0)));
  d = min(d, boxDistance(p, vec2(170.0, 170.0), vec2(60.0, 8.0)));
  d = min(d, length(p - vec2(890.0, 400.0)) - 40.0);
  if (d < best.a) best = vec4(0.0, 0.0, 0.0, d);
  return best;
}

// One ray over part of its length. rgb is the light it finds. a is 1 if it met a shape.
vec4 march(vec2 from, vec2 dir, float near, float far) {
  float t = near;
  for (int i = 0; i < 48; i++) {
    vec4 w = world(from + dir * t);
    if (w.a < 0.5) return vec4(w.rgb, 1.0);
    t += w.a;
    if (t >= far) break;
  }
  return vec4(0.0);
}`;

/**
 * Cascade 0 has a probe every 4 pixels with 4 rays each, and its rays are 4 pixels long.
 * Each next cascade has probes twice as far apart with 4 times the rays, and its rays start where the
 * last cascade's rays stop and go 4 times as far. Every cascade fits the same 512 by 288 texels.
 */
const CASCADES = `
const int MOST_CASCADES = 5;
const ivec2 STORE = ivec2(512, 288);
float spacingOf(int c) { return 4.0 * exp2(float(c)); }
// A probe keeps its rays in a square block of texels with this many on a side.
int blockOf(int c) { return 2 << c; }
float startOf(int c) { return 4.0 * (pow(4.0, float(c)) - 1.0) / 3.0; }`;

const cascade = (level: number): PassSpec => {
  const top = level === 4;
  return {
    target: `cascade${level}`,
    inputs: top ? [] : [`cascade${level + 1}`],
    fragment: `${WORLD}${CASCADES}
const int LEVEL = ${level};

// A ray that met nothing carries on as the four rays of the next cascade that point the same way.
// The four probes of that cascade around this one are blended.
vec3 carriedOn(vec2 origin, int ray) {
${
  top
    ? '  return vec3(0.0);'
    : `  int block = blockOf(LEVEL + 1);
  vec2 g = origin / spacingOf(LEVEL + 1) - 0.5;
  ivec2 base = ivec2(floor(g));
  vec2 f = fract(g);
  vec3 sum = vec3(0.0);
  for (int corner = 0; corner < 4; corner++) {
    ivec2 side = ivec2(corner & 1, corner >> 1);
    ivec2 probe = clamp(base + side, ivec2(0), STORE / block - 1);
    vec2 w = mix(1.0 - f, f, vec2(side));
    for (int k = 0; k < 4; k++) {
      int r = ray * 4 + k;
      sum += w.x * w.y * texelFetch(u_cascade${level + 1}, probe * block + ivec2(r % block, r / block), 0).rgb;
    }
  }
  return 0.25 * sum;`
}
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  fragColor = vec4(0.0);
  if (at.x >= STORE.x || at.y >= STORE.y || float(LEVEL) >= u_cascades) return;
  int block = blockOf(LEVEL);
  ivec2 probe = at / block;
  ivec2 cell = at - probe * block;
  int ray = cell.x + cell.y * block;
  vec2 origin = (vec2(probe) + 0.5) * spacingOf(LEVEL);
  float angle = (float(ray) + 0.5) / float(block * block) * 2.0 * PI;
  vec4 found = march(origin, vec2(cos(angle), sin(angle)), startOf(LEVEL), startOf(LEVEL + 1));
  if (found.a < 0.5 && float(LEVEL + 1) < u_cascades) found.rgb = carriedOn(origin, ray);
  fragColor = found;
}`,
  };
};

const lit: PassSpec = {
  inputs: ['cascade0'],
  fragment: `${WORLD}${CASCADES}
// The light at a point from the first cascade: the mean of the four rays of each of the four probes around it.
vec3 fromCascades(vec2 p) {
  vec2 g = p / spacingOf(0) - 0.5;
  ivec2 base = ivec2(floor(g));
  vec2 f = fract(g);
  vec3 sum = vec3(0.0);
  for (int corner = 0; corner < 4; corner++) {
    ivec2 side = ivec2(corner & 1, corner >> 1);
    ivec2 probe = clamp(base + side, ivec2(0), STORE / 2 - 1);
    vec2 w = mix(1.0 - f, f, vec2(side));
    for (int k = 0; k < 4; k++) sum += w.x * w.y * texelFetch(u_cascade0, probe * 2 + ivec2(k & 1, k >> 1), 0).rgb;
  }
  return 0.25 * sum;
}

// The same light the slow way: rays in every direction from the pixel itself.
vec3 fromRays(vec2 p) {
  const int RAYS = 16;
  float turn = rand2(gl_FragCoord.xy, u_frame).x;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < RAYS; i++) {
    float angle = (float(i) + turn) / float(RAYS) * 2.0 * PI;
    sum += march(p, vec2(cos(angle), sin(angle)), 0.0, startOf(MOST_CASCADES)).rgb;
  }
  return sum / float(RAYS);
}

void main() {
  vec2 p = gl_FragCoord.xy + u_jitter;
  vec4 here = world(p);
  vec3 col = u_method > 0.5 ? fromCascades(p) : fromRays(p);
  if (here.a < 0.0) col = here.rgb + 0.015;
  fragColor = vec4(col, 1.0);
}`,
};

const demo: DemoSpec = {
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Light found by', options: ['Many rays from every pixel', 'Radiance cascades'], value: 1 },
    { kind: 'slider', id: 'cascades', label: 'Cascades', min: 1, max: 5, step: 1, value: 5 },
  ],
  passes: [cascade(4), cascade(3), cascade(2), cascade(1), cascade(0), lit],
};

export default demo;
