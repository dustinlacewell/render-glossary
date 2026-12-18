import type { DemoSpec, PassSpec } from '../types.ts';

/** The finest grid has cells an eighth of a metre wide. Each coarser level doubles that. */
const GRID = `
#define VOXEL_MIN vec3(-3.5, 0.0, -3.0)
#define VOXEL_TILES 8
const ivec3 CELLS0 = ivec3(56, 32, 48);
const float CELL0 = 0.125;
#include "scenes/nightroom"`;

const LEVELS = 4;

/**
 * Turns the room into voxels. Each level has two textures.
 * "light" holds the light that the surfaces in a voxel send out, and how solid the voxel is on average.
 * "solid" holds how solid the voxel is along x, along y and along z.
 */
const voxelize: PassSpec = {
  target: ['light0', 'solid0'],
  fragment: `${GRID}
#include "bounce"
#include "voxels"
void main() {
  ivec3 v = voxelOfTexel(ivec2(gl_FragCoord.xy), CELLS0);
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  if (v.x < 0) return;
  vec3 c = voxelCentre(v, CELL0);
  float d = map(c).x;
  if (abs(d) > 0.87 * CELL0) return;
  vec3 n = normalAt(c);
  vec3 p = c - n * d;
  Surface s = surfaceOf(int(map(p).y), p);
  fragColor = vec4(sunBounce(p, n, s) + s.emit, 1.0);
  fragColor1 = vec4(1.0);
}`,
};

/**
 * A coarser level: each voxel stands for the eight under it. This is a mip map in 3D.
 * A floor is one solid layer. Seen from above it blocks everything. Seen from the side it blocks only
 * the rays that run inside that layer. One number cannot say both, so a voxel keeps one for each axis.
 * Along an axis, two voxels in a row block as much as the more solid one of them.
 */
const coarser = (level: number): PassSpec => ({
  inputs: [`light${level - 1}`, `solid${level - 1}`],
  target: [`light${level}`, `solid${level}`],
  fragment: `${GRID}
#include "voxels"
void main() {
  ivec3 v = voxelOfTexel(ivec2(gl_FragCoord.xy), CELLS0 >> ${level});
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  if (v.x < 0) return;
  vec3 solid[8];
  vec4 light = vec4(0.0);
  for (int i = 0; i < 8; i++) {
    ivec3 child = v * 2 + ivec3(i & 1, (i >> 1) & 1, i >> 2);
    solid[i] = voxelFetch(u_solid${level - 1}, child, CELLS0 >> ${level - 1}).xyz;
    light += voxelFetch(u_light${level - 1}, child, CELLS0 >> ${level - 1});
  }
  if (light.a < 1e-5) return;
  vec3 along = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    int j = i + (i / 2) * 2;
    along += 0.25 * vec3(max(solid[2 * i].x, solid[2 * i + 1].x), max(solid[j].y, solid[j + 2].y), max(solid[i].z, solid[i + 4].z));
  }
  float mean = (along.x + along.y + along.z) / 3.0;
  // The light is the mean light of the solid parts. It is stored times the mean solidity, so that a
  // smooth read between a full voxel and an empty one comes out right.
  fragColor = vec4(light.rgb / light.a * mean, mean);
  fragColor1 = vec4(along, 0.0);
}`,
});

const lit: PassSpec = {
  inputs: Array.from({ length: LEVELS }, (_, level) => [`light${level}`, `solid${level}`]).flat(),
  fragment: `${GRID}
#include "view"
#include "voxels"
#include "patches"
// Tangent of half the angle of one cone.
const float CONE = 0.36;
const float STRENGTH = 1.6;

// The voxels of one level at a point. rgb is the light of the solid parts. a is how solid they are for
// a ray that travels along dir.
vec4 level(vec3 p, int k, vec3 dir) {
  vec4 light;
  vec3 solid;
  if (k == 0) {
    light = voxelSample(u_light0, p, CELLS0, CELL0);
    solid = voxelSample(u_solid0, p, CELLS0, CELL0).xyz;
  } else if (k == 1) {
    light = voxelSample(u_light1, p, CELLS0 >> 1, CELL0 * 2.0);
    solid = voxelSample(u_solid1, p, CELLS0 >> 1, CELL0 * 2.0).xyz;
  } else if (k == 2) {
    light = voxelSample(u_light2, p, CELLS0 >> 2, CELL0 * 4.0);
    solid = voxelSample(u_solid2, p, CELLS0 >> 2, CELL0 * 4.0).xyz;
  } else {
    light = voxelSample(u_light3, p, CELLS0 >> 3, CELL0 * 8.0);
    solid = voxelSample(u_solid3, p, CELLS0 >> 3, CELL0 * 8.0).xyz;
  }
  return vec4(light.a > 1e-4 ? light.rgb / light.a : vec3(0.0), dot(abs(dir), solid));
}

// One cone. It steps away from the surface, and at each step reads the level whose voxels are as wide
// as the cone is there. Near the surface it reads fine voxels. Far away it reads coarse ones.
// It stops when the voxels it has passed through add up to solid.
vec3 cone(vec3 from, vec3 dir) {
  vec3 light = vec3(0.0);
  float blocked = 0.0;
  float t = 2.0 * CELL0;
  for (int i = 0; i < 32; i++) {
    float width = max(2.0 * CONE * t, CELL0);
    float k = min(log2(width / CELL0), 3.0);
    vec3 at = from + dir * t;
    vec4 s = mix(level(at, int(k), dir), level(at, min(int(k) + 1, 3), dir), fract(k));
    // Steps are half a cone width apart, so each sample counts for half its voxel.
    float a = 1.0 - sqrt(1.0 - min(s.a, 0.999));
    light += (1.0 - blocked) * a * s.rgb;
    blocked += (1.0 - blocked) * a;
    if (blocked > 0.97 || t > 9.0) break;
    t += 0.5 * width;
  }
  return light;
}

// Six cones: one along the normal and five that lean away from it. A cone that leans counts for less,
// as light that arrives at a slant does. Each frame turns the five by a different angle.
vec3 coneGather(vec3 p, vec3 n, float turn) {
  mat3 frame = basisFrom(n);
  vec3 from = p + n * 2.0 * CELL0;
  vec3 sum = cone(from, n);
  for (int i = 0; i < 5; i++) {
    float angle = (float(i) + turn) * 0.4 * PI;
    sum += 0.57 * cone(from, normalize(0.57 * n + 0.82 * (cos(angle) * frame[0] + sin(angle) * frame[1])));
  }
  return sum / 3.85;
}

void main() {
  cutaway = true;
  Primary h = primaryHit(gl_FragCoord.xy);
  cutaway = false;
  vec3 col = sky(-h.v);
  if (h.hit) {
    if (u_view > 0.5) {
      // What the cones read: the voxel under each point of surface.
      vec4 voxel = voxelFetch(u_light0, voxelAt(h.p - h.n * 0.3 * CELL0, CELL0), CELLS0);
      col = (voxel.rgb + 0.02) * (1.0 - 0.5 * squareLines(h.p, h.n, CELL0, 0.008));
    } else {
      vec3 gathered = u_light > 0.5 ? STRENGTH * coneGather(h.p, h.n, rand2(gl_FragCoord.xy, u_frame).x) : vec3(0.0);
      col = h.s.albedo * gathered + h.s.emit;
    }
  }
  fragColor = vec4(col, 1.0);
}`,
};

const demo: DemoSpec = {
  camera: {
    target: [0, 1.3, 0],
    distance: 8,
    focal: 2.2,
    yaw: -0.15,
    pitch: 0.18,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.03, 0.6],
  },
  compare: { control: 'light', off: 0 },
  controls: [
    { kind: 'choice', id: 'light', label: 'Light', options: ['Glow only', 'Voxel cone tracing'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit picture', 'What the voxels hold'], value: 0 },
  ],
  passes: [voxelize, ...Array.from({ length: LEVELS - 1 }, (_, i) => coarser(i + 1)), lit],
};

export default demo;
