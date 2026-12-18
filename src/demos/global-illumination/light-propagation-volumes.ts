import type { DemoSpec, PassSpec } from '../types.ts';

/** The grid: cells a quarter of a metre wide over the whole room. */
const GRID = `
#define VOXEL_MIN vec3(-3.5, 0.0, -3.0)
#define VOXEL_TILES 8
const ivec3 CELLS = ivec3(28, 14, 24);
const float CELL = 0.25;
#include "scenes/sunroom"`;

const STEPS = 20;

/**
 * Step one puts light into the cells that hold a sunlit surface.
 * "wave" is the light on the move. "heading" is the way it moves. "sum" is all the light that has
 * passed through a cell so far.
 */
const inject: PassSpec = {
  target: ['waveA', 'headingA', 'sumA'],
  fragment: `${GRID}
#include "bounce"
#include "voxels"
void main() {
  ivec3 v = voxelOfTexel(ivec2(gl_FragCoord.xy), CELLS);
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  fragColor2 = vec4(0.0);
  if (v.x < 0) return;
  vec3 c = voxelCentre(v, CELL);
  float d = map(c).x;
  vec3 light = vec3(0.0);
  vec3 n = vec3(0.0);
  if (abs(d) < 0.75 * CELL) {
    n = normalAt(c);
    vec3 p = c - n * d;
    Surface s = surfaceOf(int(map(p).y), p);
    light = sunBounce(p, n, s) + s.emit;
  }
  // Alpha marks a cell that is inside a wall. Light does not pass into such a cell.
  fragColor = vec4(light, d < -0.3 * CELL ? 1.0 : 0.0);
  // The light leaves a surface along its normal.
  fragColor1 = vec4(n, 0.0);
}`,
};

/**
 * Each later step moves the light one cell on. A cell hands its light to its six neighbours:
 * most to the one its light is heading for, some to the four at the sides, none back.
 * The real method keeps the heading as two bands of spherical harmonics for each colour.
 */
const propagate = (step: number): PassSpec => {
  const [from, to] = step % 2 === 0 ? ['A', 'B'] : ['B', 'A'];
  return {
    inputs: [`wave${from}`, `heading${from}`, `sum${from}`],
    target: [`wave${to}`, `heading${to}`, `sum${to}`],
    fragment: `${GRID}
#include "voxels"
// The share of a cell's light that goes to the neighbour in direction "toward".
float share(vec3 heading, vec3 toward) {
  float along = dot(heading, toward);
  if (along < -0.5) return 0.0;
  float total = 0.0;
  for (int i = 0; i < 6; i++) {
    vec3 axis = vec3(i / 2 == 0, i / 2 == 1, i / 2 == 2) * (i % 2 == 0 ? 1.0 : -1.0);
    float a = dot(heading, axis);
    if (a >= -0.5) total += 0.35 + max(a, 0.0);
  }
  return (0.35 + max(along, 0.0)) / total;
}

void main() {
  ivec3 v = voxelOfTexel(ivec2(gl_FragCoord.xy), CELLS);
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  fragColor2 = vec4(0.0);
  if (v.x < 0) return;
  vec4 wave = voxelFetch(u_wave${from}, v, CELLS);
  vec3 sum = voxelFetch(u_sum${from}, v, CELLS).rgb;
  if (${step}.0 >= u_steps) {
    fragColor = wave;
    fragColor1 = voxelFetch(u_heading${from}, v, CELLS);
    fragColor2 = vec4(sum, 0.0);
    return;
  }
  vec3 next = vec3(0.0);
  vec3 heading = vec3(0.0);
  if (wave.a < 0.5) {
    for (int i = 0; i < 6; i++) {
      ivec3 offset = ivec3(i / 2 == 0, i / 2 == 1, i / 2 == 2) * (i % 2 == 0 ? 1 : -1);
      vec3 theirs = voxelFetch(u_wave${from}, v - offset, CELLS).rgb;
      vec3 theirHeading = voxelFetch(u_heading${from}, v - offset, CELLS).xyz;
      if (dot(theirHeading, theirHeading) < 0.25) continue;
      vec3 arrived = theirs * share(normalize(theirHeading), vec3(offset));
      next += arrived;
      heading += dot(arrived, vec3(1.0)) * vec3(offset);
    }
  }
  fragColor = vec4(next, wave.a);
  fragColor1 = vec4(dot(heading, heading) > 0.0 ? normalize(heading) : vec3(0.0), 0.0);
  fragColor2 = vec4(sum + next, 0.0);
}`,
  };
};

const lit: PassSpec = {
  inputs: ['sumA'],
  fragment: `${GRID}
#include "view"
#include "voxels"
#include "patches"
// The cells hold light on the move, not light on a surface. This sets how bright a surface gets from it.
const float STRENGTH = 0.9;

void main() {
  cutaway = true;
  Primary h = primaryHit(gl_FragCoord.xy);
  cutaway = false;
  vec3 col = sky(-h.v);
  if (h.hit) {
    vec3 at = h.p + h.n * CELL;
    vec3 spread = vec3(0.0);
    if (u_light > 0.5) {
      spread = STRENGTH * (u_view > 0.5 ? voxelFetch(u_sumA, voxelAt(at, CELL), CELLS).rgb : voxelSample(u_sumA, at, CELLS, CELL).rgb);
    }
    col = shadeSun(h.p, h.n, h.v, h.s) + h.s.albedo * spread + h.s.emit;
    if (u_view > 0.5) col *= 1.0 - 0.35 * squareLines(h.p, h.n, CELL, 0.012);
  }
  fragColor = vec4(col, 1.0);
}`,
};

const demo: DemoSpec = {
  camera: {
    target: [0, 1.4, 0],
    distance: 8,
    focal: 2.2,
    yaw: 0.2,
    pitch: 0.2,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.03, 0.6],
  },
  compare: { control: 'light', off: 0 },
  controls: [
    { kind: 'choice', id: 'light', label: 'Light', options: ['Sun only', 'With the volume'], value: 1 },
    { kind: 'slider', id: 'steps', label: 'Steps of spreading', min: 1, max: STEPS, step: 1, value: 16 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Smooth', 'The cells'], value: 0 },
  ],
  passes: [inject, ...Array.from({ length: STEPS }, (_, step) => propagate(step)), lit],
};

export default demo;
