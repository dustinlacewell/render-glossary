#include "analytic"
// Light probes on a regular grid, and the small balls that show where they are.
// A surface lit by a probe gets the light at the probe's position, not at its own.

// One corner of the grid cell around p, picked with the chance that smooth blending would give its weight.
// "count" is how many probes the grid has along each axis. A point outside the grid gets the probes at its edge.
vec3 gridCorner(vec3 p, vec3 origin, float spacing, ivec3 count, vec3 pick) {
  vec3 g = (p - origin) / spacing;
  return origin + clamp(floor(g) + step(pick, fract(g)), vec3(0.0), vec3(count - 1)) * spacing;
}

// Three random numbers for one pixel and frame.
vec3 rand3(vec2 pixel, float frame) {
  return vec3(rand2(pixel, frame), fract(hash12(pixel + 19.19) + frame * 0.6180339887));
}

// The nearest probe ball on a ray that is farther than "after", for a grid of "count" probes.
// Returns the distance or -1.
// A ray that hits a ball passes close to the ball's centre. So it is enough to look at the grid
// planes that the ray crosses, and in each plane at the one probe nearest to the crossing.
float gridBallHit(vec3 ro, vec3 rd, vec3 origin, float spacing, ivec3 count, float radius, float after, out vec3 centre) {
  float best = -1.0;
  centre = origin;
  for (int axis = 0; axis < 3; axis++) {
    if (abs(rd[axis]) < 1e-5) continue;
    for (int i = 0; i < 32; i++) {
      if (i >= count[axis]) break;
      float t = (origin[axis] + float(i) * spacing - ro[axis]) / rd[axis];
      if (t < 0.0) continue;
      vec3 index = clamp(round((ro + rd * t - origin) / spacing), vec3(0.0), vec3(count - 1));
      index[axis] = float(i);
      vec3 c = origin + index * spacing;
      float hit = ballHit(ro, rd, c, radius);
      if (hit > after && (best < 0.0 || hit < best)) {
        best = hit;
        centre = c;
      }
    }
  }
  return best;
}
