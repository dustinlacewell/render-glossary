// A 3D grid of cells kept in a flat texture: one tile for each layer of the grid along z.
// Define VOXEL_MIN (the low corner, vec3) and VOXEL_TILES (tiles in one row) first.
// "cells" is the size of the grid in cells. "size" is the width of one cell in metres.

// The cell that a texel stands for. x is -1 for a texel outside the grid.
ivec3 voxelOfTexel(ivec2 texel, ivec3 cells) {
  ivec2 tile = texel / cells.xy;
  int z = tile.x + tile.y * VOXEL_TILES;
  if (tile.x >= VOXEL_TILES || z >= cells.z) return ivec3(-1);
  return ivec3(texel - tile * cells.xy, z);
}

ivec2 texelOfVoxel(ivec3 v, ivec3 cells) {
  return v.xy + ivec2(v.z % VOXEL_TILES, v.z / VOXEL_TILES) * cells.xy;
}

bool voxelInside(ivec3 v, ivec3 cells) {
  return all(greaterThanEqual(v, ivec3(0))) && all(lessThan(v, cells));
}

vec3 voxelCentre(ivec3 v, float size) { return VOXEL_MIN + (vec3(v) + 0.5) * size; }

ivec3 voxelAt(vec3 p, float size) { return ivec3(floor((p - VOXEL_MIN) / size)); }

// One cell. A cell outside the grid is empty.
vec4 voxelFetch(sampler2D grid, ivec3 v, ivec3 cells) {
  return voxelInside(v, cells) ? texelFetch(grid, texelOfVoxel(v, cells), 0) : vec4(0.0);
}

// A smooth read at a world point: a blend of the eight cells around it.
vec4 voxelSample(sampler2D grid, vec3 p, ivec3 cells, float size) {
  vec3 g = (p - VOXEL_MIN) / size - 0.5;
  ivec3 b = ivec3(floor(g));
  vec3 f = fract(g);
  vec4 x00 = mix(voxelFetch(grid, b, cells), voxelFetch(grid, b + ivec3(1, 0, 0), cells), f.x);
  vec4 x10 = mix(voxelFetch(grid, b + ivec3(0, 1, 0), cells), voxelFetch(grid, b + ivec3(1, 1, 0), cells), f.x);
  vec4 x01 = mix(voxelFetch(grid, b + ivec3(0, 0, 1), cells), voxelFetch(grid, b + ivec3(1, 0, 1), cells), f.x);
  vec4 x11 = mix(voxelFetch(grid, b + ivec3(0, 1, 1), cells), voxelFetch(grid, b + ivec3(1, 1, 1), cells), f.x);
  return mix(mix(x00, x10, f.y), mix(x01, x11, f.y), f.z);
}
