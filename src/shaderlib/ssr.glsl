#include "brdf"
#include "gbuffer"
// Screen-space ray marching against a depth pyramid.
// Depths are stored as 1 / view depth, so a larger value is nearer. 0 means sky.
//   level 0, r   the depth of that pixel
//   every level, g   the nearest depth in the cell and its border pixels: a safe bound for skipping
// A march returns: xy = hit uv, z = 1 on a hit, w = steps used.

bool offScreen(vec2 uv) { return uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0; }

const int HIZ_MAX_LEVEL = 6;

// Two neighbouring pixels belong to different objects when their depths differ by more than this ratio.
const float EDGE_RATIO = 0.05;

float pixelInvDepth(sampler2D hiz, ivec2 pixel) {
  return texelFetch(hiz, clamp(pixel, ivec2(0), ivec2(u_res) - 1), 0).r;
}

// The scene depth at any point, blended from the four pixels around it. 1 / depth blends exactly on a flat
// surface. "continuous" is false where the four pixels span an edge between objects: there is no surface there.
float sceneInvDepth(sampler2D hiz, vec2 uv, out bool continuous) {
  vec2 t = uv * u_res - 0.5;
  ivec2 corner = ivec2(floor(t));
  vec2 f = fract(t);
  float a = pixelInvDepth(hiz, corner);
  float b = pixelInvDepth(hiz, corner + ivec2(1, 0));
  float c = pixelInvDepth(hiz, corner + ivec2(0, 1));
  float d = pixelInvDepth(hiz, corner + ivec2(1, 1));
  float nearest = max(max(a, b), max(c, d));
  float farthest = min(min(a, b), min(c, d));
  continuous = nearest - farthest < EDGE_RATIO * nearest;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Hi-Z march. The ray skips a whole cell when it stays in front of that cell's nearest surface.
// At the full-size level it walks one pixel at a time and looks for the point where it passes
// from the front of a surface to the back. A ray that is already behind an object never counts:
// the depth buffer does not say how thick the object is.
// With maxLevel 0 the march never leaves the full-size level, and so visits every pixel on the ray.
vec4 ssrHiZ(sampler2D hiz, vec3 origin, vec3 dir, float maxDist, int maxLevel, int maxSteps) {
  vec3 a = camProject(origin);
  float away = dot(dir, camBasis()[2]);
  float len = away < 0.0 ? min(maxDist, (a.z - 0.1) / -away) : maxDist;
  vec3 b = camProject(origin + dir * len);
  // In (uv, 1 / depth) space the ray is a straight line. k runs from 0 to 1 along it.
  vec3 s0 = vec3(a.xy, 1.0 / a.z);
  vec3 ds = vec3(b.xy, 1.0 / b.z) - s0;
  float pixels = max(length(ds.xy * u_res), 1.0);
  vec2 ahead = sign(ds.xy) * 0.1 / u_res;
  float k = 2.0 / pixels;
  int level = min(2, maxLevel);
  for (int i = 0; i < maxSteps; i++) {
    vec3 s = s0 + ds * k;
    // Look a little way ahead, so a point on a cell border belongs to the cell it is about to enter.
    vec2 probe = s.xy + ahead;
    if (k >= 1.0 || offScreen(probe)) return vec4(s.xy, 0.0, float(i + 1));
    vec2 size = vec2(textureSize(hiz, level));
    vec2 cell = min(floor(probe * size), size - 1.0);
    float nearest = texelFetch(hiz, ivec2(cell), level).g;
    vec2 edge = (cell + step(vec2(0.0), ds.xy)) / size;
    float kx = abs(ds.x) > 1e-7 ? (edge.x - s0.x) / ds.x : 2.0;
    float ky = abs(ds.y) > 1e-7 ? (edge.y - s0.y) / ds.y : 2.0;
    float kExit = max(min(kx, ky), k + 0.05 / pixels);
    vec3 e = s0 + ds * min(kExit, 1.0);
    if (min(s.z, e.z) > nearest) {
      k = kExit;
      level = min(level + 1, maxLevel);
      continue;
    }
    if (level > 0) {
      // A ray that moves away from the camera is clear until it reaches the cell's nearest depth.
      // Jump to that point before the finer look.
      if (ds.z < 0.0) k = clamp((nearest - s0.z) / ds.z, k, kExit);
      level--;
      continue;
    }
    // One pixel. A hit needs the ray in front of the surface where it enters and behind it where it leaves.
    bool surfaceIn;
    bool surfaceOut;
    float gapIn = s.z - sceneInvDepth(hiz, s.xy, surfaceIn);
    float gapOut = e.z - sceneInvDepth(hiz, e.xy, surfaceOut);
    if (surfaceIn && surfaceOut && gapIn >= -1e-4 * s.z && gapOut <= 0.0) {
      float along = clamp(gapIn / max(gapIn - gapOut, 1e-9), 0.0, 1.0);
      return vec4(mix(s.xy, e.xy, along), 1.0, float(i + 1));
    }
    k = kExit;
  }
  return vec4(0.0, 0.0, 0.0, float(maxSteps));
}

// The march every demo uses: exact to the pixel, with the pyramid to skip empty space.
vec4 ssrTrace(sampler2D hiz, vec3 origin, vec3 dir, float maxDist) {
  return ssrHiZ(hiz, origin, dir, maxDist, HIZ_MAX_LEVEL, 400);
}

// Reflection strength of a G-buffer pixel, with rough surfaces faded out.
vec3 reflectionWeight(GPixel g) {
  return envBRDFApprox(g.f0, g.rough, max(dot(g.n, g.v), 0.0)) * reflectionFade(g.rough);
}

// Fades a hit near the screen border, where the data runs out.
float edgeFade(vec2 uv) {
  vec2 d = min(uv, 1.0 - uv);
  return smoothstep(0.0, 0.08, min(d.x, d.y));
}
