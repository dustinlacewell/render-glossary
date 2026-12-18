#include "common"
#include "camera"
// What a denoiser knows about the surface in each pixel. It is exact, since it comes from the
// camera's own ray and not from random rays. The sight pass writes it once a frame:
//   u_guideTint  rgb: the surface's own colour. a: its depth along the view, below 0 for no surface.
//   u_guideFace  xyz: which way the surface faces. w: which object it is.
//   u_guideWas   xy: the pixel where this surface was one frame ago. z: its depth then.
struct Guide {
  bool hit;
  vec3 tint;
  float z;
  vec3 n;
  int id;
  // The point in the world.
  vec3 p;
};

bool onScreen(ivec2 at) { return all(greaterThanEqual(at, ivec2(0))) && all(lessThan(at, ivec2(u_res))); }

Guide guideAt(ivec2 at) {
  vec4 tint = texelFetch(u_guideTint, at, 0);
  vec4 face = texelFetch(u_guideFace, at, 0);
  return Guide(tint.a > 0.0, tint.rgb, tint.a, face.xyz, int(face.w + 0.5), camUnproject((vec2(at) + 0.5) / u_res, tint.a));
}

// How far two pixels can be trusted to show the same surface, 0..1. They must be the same object,
// face the same way, and lie in one plane. Light may be shared between such pixels and no others.
float alike(Guide a, Guide b) {
  if (!b.hit || a.id != b.id) return 0.0;
  float offPlane = abs(dot(a.n, b.p - a.p));
  return pow(max(dot(a.n, b.n), 0.0), 32.0) * exp(-offPlane / (0.01 * a.z));
}
