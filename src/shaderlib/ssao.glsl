#include "brdf"
#include "gbuffer"
// Screen-space ambient occlusion. Every method here reads only the depth and normal the camera stored.
// Each returns openness: 1 is fully open to the sky, 0 is fully closed in.

// The world position of what the camera sees at a screen point.
// The depth belongs to the centre of a pixel, so the position is taken there too.
// Pairing a pixel's depth with a point elsewhere in the pixel tilts every flat surface a little,
// and the tilt shows as contour lines in the occlusion.
vec3 seenAt(vec2 uv) {
  ivec2 pixel = clamp(ivec2(uv * u_res), ivec2(0), ivec2(u_res) - 1);
  float invZ = texelFetch(u_gcolor, pixel, 0).a;
  return camUnproject((vec2(pixel) + 0.5) / u_res, invZ > 0.0 ? 1.0 / invZ : 1e4);
}

// How far across the screen, in uv, one metre reaches at a view depth.
vec2 uvPerMetre(float viewDepth) {
  return vec2(u_res.y / u_res.x, 1.0) * u_camFocal / (2.0 * viewDepth);
}

bool outside(vec2 uv) { return uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0; }

// The first method: scatter points around the pixel and count how many are hidden behind the depth buffer.
// With a full sphere of points, half of them are inside a flat wall, so open walls come out grey.
// A hemisphere along the normal fixes that.
float pointOpenness(GPixel g, float radius, bool hemisphere, vec2 xi) {
  const int COUNT = 16;
  mat3 frame = basisFrom(g.n);
  float hidden = 0.0;
  for (int i = 0; i < COUNT; i++) {
    float f = (float(i) + 0.5) / float(COUNT);
    float phi = float(i) * 2.39996 + xi.x * 2.0 * PI;
    float up = fract(float(i) * 0.618034 + xi.y);
    float z = hemisphere ? up : up * 2.0 - 1.0;
    float spread = sqrt(max(0.0, 1.0 - z * z));
    vec3 point = g.p + frame * vec3(spread * cos(phi), spread * sin(phi), z) * radius * mix(0.3, 1.0, f);
    vec3 screen = camProject(point);
    if (outside(screen.xy)) continue;
    float sceneDepth = camProject(seenAt(screen.xy)).z;
    // A surface far in front of the point is another object. It does not count.
    float near = smoothstep(0.0, 1.0, radius / max(abs(screen.z - sceneDepth), 1e-4));
    hidden += step(sceneDepth, screen.z - 0.02) * near;
  }
  return 1.0 - hidden / float(COUNT);
}

// Horizon-based: walk outward in a few screen directions and find the highest thing seen above the surface.
// A high horizon all round means little sky.
float horizonOpenness(GPixel g, vec2 uv, float radius, vec2 xi) {
  const int DIRECTIONS = 8;
  const int STEPS = 6;
  vec2 reach = uvPerMetre(1.0 / g.invZ) * radius;
  float closed = 0.0;
  for (int d = 0; d < DIRECTIONS; d++) {
    float angle = (float(d) + xi.x) * 2.0 * PI / float(DIRECTIONS);
    vec2 dir = vec2(cos(angle), sin(angle));
    float horizon = 0.0;
    for (int s = 0; s < STEPS; s++) {
      float t = (float(s) + fract(xi.y + float(d) * 0.618034)) / float(STEPS);
      vec2 at = uv + dir * reach * t;
      if (outside(at)) break;
      vec3 toward = seenAt(at) - g.p;
      float dist = length(toward);
      float fade = reachFade(dist, radius);
      horizon = max(horizon, dot(toward / max(dist, 1e-4), g.n) * fade);
    }
    closed += saturate((horizon - 0.08) / 0.92);
  }
  return 1.0 - closed / float(DIRECTIONS);
}

// The sky seen between two horizon angles in one slice, weighted by the cosine to the normal.
float sliceArc(float h, float n) { return 0.25 * (cos(n) + 2.0 * h * sin(n) - cos(2.0 * h - n)); }

// Ground-truth AO: the same horizon search, but each slice is integrated exactly, with the cosine weight
// that real sky light has. Its result matches traced rays for whatever is on screen.
float groundTruthOpenness(GPixel g, vec2 uv, float radius, vec2 xi) {
  const int SLICES = 6;
  const int STEPS = 6;
  const float HALF_PI = 1.57079633;
  mat3 cam = camBasis();
  vec2 reach = uvPerMetre(1.0 / g.invZ) * radius;
  float open = 0.0;
  for (int s = 0; s < SLICES; s++) {
    float angle = (float(s) + xi.x) * PI / float(SLICES);
    vec2 dir = vec2(cos(angle), sin(angle));
    vec3 along = cam[0] * dir.x + cam[1] * dir.y;
    vec3 axis = normalize(cross(along, g.v));
    vec3 flatNormal = g.n - axis * dot(g.n, axis);
    float weight = length(flatNormal);
    float tilt = sign(dot(along - dot(along, g.v) * g.v, flatNormal)) *
                 acos(clamp(dot(flatNormal, g.v) / max(weight, 1e-4), -1.0, 1.0));
    vec2 horizonCos = vec2(-1.0);
    for (int side = 0; side < 2; side++) {
      float way = side == 0 ? -1.0 : 1.0;
      for (int i = 0; i < STEPS; i++) {
        float t = (float(i) + fract(xi.y + float(s) * 0.618034)) / float(STEPS);
        vec2 at = uv + way * dir * reach * t;
        if (outside(at)) break;
        vec3 toward = seenAt(at) - g.p;
        float dist = length(toward);
        float fade = reachFade(dist, radius);
        float c = mix(-1.0, dot(toward / max(dist, 1e-4), g.v), fade);
        if (side == 0) horizonCos.x = max(horizonCos.x, c); else horizonCos.y = max(horizonCos.y, c);
      }
    }
    float h0 = tilt + max(-acos(horizonCos.x) - tilt, -HALF_PI);
    float h1 = tilt + min(acos(horizonCos.y) - tilt, HALF_PI);
    open += weight * (sliceArc(h0, tilt) + sliceArc(h1, tilt));
  }
  return saturate(open / float(SLICES));
}

// The lit colour of a G-buffer pixel with its sky light scaled by openness. Needs a scene for ambientLight.
#define OCCLUDE(g, openness) ((g).color - (g).diffuse * ambientLight((g).n) * (1.0 - (openness)))
