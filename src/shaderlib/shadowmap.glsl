#include "lightview"
// Shadow map lookups. Each returns how lit a point is: 1 is fully lit, 0 is fully in shadow.
// The map is the texture u_shadow. "size" is how many texels the map has across one view:
// a lookup reads it as a map of that size, so a demo can show what a small map looks like.

// The depth one texel stores.
float texelDepth(int tile, vec2 texel, float size) {
  vec2 cell = vec2(float(tile % SHADOW_COLS), float(tile / SHADOW_COLS));
  vec2 uv = (cell + (clamp(texel, vec2(0.0), vec2(size - 1.0)) + 0.5) / size) / atlasGrid();
  return texelFetch(u_shadow, ivec2(uv * u_res), 0).r;
}

// The plain test: is the point nearer to the light than what the map stored? Bias is in metres.
float shadowHard(int tile, vec3 p, float bias, float size) {
  LightView view = lightView(tile);
  vec3 l = toLight(view, p);
  if (outsideLight(l)) return 1.0;
  return step(l.z - bias / view.range, texelDepth(tile, floor(l.xy * size), size));
}

// How much the depth of a flat surface changes from one texel to the next, as the light sees it.
// A filter that knows this tests each texel against the surface's own depth there. Without it,
// a wide filter on a slope tests texels the slope has already passed, and stripes the lit surface.
vec2 depthSlope(LightView view, vec3 p, vec3 n, float size) {
  vec3 forward = view.ortho ? view.basis[2] : normalize(p - view.origin);
  float texel = 2.0 * view.extent * (view.ortho ? 1.0 : distance(p, view.origin)) / size;
  float facing = min(dot(n, forward), -0.2);
  vec2 perMetre = clamp(-vec2(dot(n, view.basis[0]), dot(n, view.basis[1])) / facing, -5.0, 5.0);
  return perMetre * texel / view.range;
}

// The test on one texel. "origin" is where the point lies in the map, in texels.
float texelTest(int tile, float depth, vec2 slope, vec2 origin, vec2 texel, float size) {
  return step(depth + dot(slope, texel + 0.5 - origin), texelDepth(tile, texel, size));
}

// Four tests blended by position between the texel centres. Graphics cards do this in one read.
float blendedTest(int tile, float depth, vec2 slope, vec2 origin, vec2 at, float size) {
  vec2 base = floor(at - 0.5);
  vec2 f = at - 0.5 - base;
  float a = texelTest(tile, depth, slope, origin, base, size);
  float b = texelTest(tile, depth, slope, origin, base + vec2(1.0, 0.0), size);
  float c = texelTest(tile, depth, slope, origin, base + vec2(0.0, 1.0), size);
  float d = texelTest(tile, depth, slope, origin, base + vec2(1.0, 1.0), size);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float squareOfTests(int tile, vec3 l, float depth, vec2 slope, float size, int radius) {
  vec2 origin = l.xy * size;
  float lit = 0.0;
  for (int y = -radius; y <= radius; y++) {
    for (int x = -radius; x <= radius; x++) {
      lit += blendedTest(tile, depth, slope, origin, origin + vec2(float(x), float(y)), size);
    }
  }
  float width = float(2 * radius + 1);
  return lit / (width * width);
}

// Percentage-closer filtering: run the test on a square of texels and average the results.
float shadowPCF(int tile, vec3 p, float bias, float size, int radius) {
  LightView view = lightView(tile);
  vec3 l = toLight(view, p);
  if (outsideLight(l)) return 1.0;
  return squareOfTests(tile, l, l.z - bias / view.range, vec2(0.0), size, radius);
}

// The same for a surface whose normal is known. It needs far less bias.
float shadowPCF(int tile, vec3 p, vec3 n, float bias, float size, int radius) {
  LightView view = lightView(tile);
  vec3 l = toLight(view, p);
  if (outsideLight(l)) return 1.0;
  return squareOfTests(tile, l, l.z - bias / view.range, depthSlope(view, p, n, size), size, radius);
}

// A point on a disc, for scattered taps. i runs from 0 to count - 1.
vec2 discTap(int i, int count, float turn) {
  float angle = float(i) * 2.39996 + turn * 2.0 * PI;
  return sqrt((float(i) + 0.5) / float(count)) * vec2(cos(angle), sin(angle));
}

// Percentage-closer soft shadows. First find how far in front of the point the blockers are.
// Then filter with a width in proportion to that gap: a shadow is sharp where it touches
// the thing that casts it, and soft far from it. lightTan is the tangent of half the light's angular size.
float shadowPCSS(int tile, vec3 p, vec3 n, float bias, float size, float lightTan, vec2 xi) {
  const int SEARCH = 16;
  const int TAPS = 24;
  LightView view = lightView(tile);
  vec3 l = toLight(view, p);
  if (outsideLight(l)) return 1.0;
  float depth = l.z - bias / view.range;
  vec2 slope = depthSlope(view, p, n, size);
  vec2 origin = l.xy * size;
  float texelsPerMetre = size / (2.0 * view.extent);
  float searchRadius = clamp(lightTan * l.z * view.range * texelsPerMetre, 1.0, 24.0);
  float blockers = 0.0;
  float blockerDepth = 0.0;
  for (int i = 0; i < SEARCH; i++) {
    vec2 texel = floor(origin + discTap(i, SEARCH, xi.x) * searchRadius);
    float stored = texelDepth(tile, texel, size);
    if (stored < depth + dot(slope, texel + 0.5 - origin)) {
      blockers += 1.0;
      blockerDepth += stored;
    }
  }
  if (blockers < 0.5) return 1.0;
  float gap = (l.z - blockerDepth / blockers) * view.range;
  float radius = clamp(gap * lightTan * texelsPerMetre, 0.6, 24.0);
  float lit = 0.0;
  for (int i = 0; i < TAPS; i++) {
    lit += blendedTest(tile, depth, slope, origin, origin + discTap(i, TAPS, xi.y) * radius, size);
  }
  return lit / float(TAPS);
}

// The first four powers of the stored depth, averaged over a blurred patch of the map.
// A real renderer blurs a moment map once. Here the blur is done at the lookup.
vec4 blurredMoments(int tile, vec2 at, float size, int radius) {
  vec2 base = floor(at - 0.5);
  vec2 f = at - 0.5 - base;
  vec4 sum = vec4(0.0);
  float total = 0.0;
  for (int y = -radius; y <= radius + 1; y++) {
    for (int x = -radius; x <= radius + 1; x++) {
      float wx = x == -radius ? 1.0 - f.x : (x == radius + 1 ? f.x : 1.0);
      float wy = y == -radius ? 1.0 - f.y : (y == radius + 1 ? f.y : 1.0);
      float z = texelDepth(tile, base + vec2(float(x), float(y)), size);
      float z2 = z * z;
      sum += vec4(z, z2, z2 * z, z2 * z2) * wx * wy;
      total += wx * wy;
    }
  }
  return sum / total;
}

// Variance shadow maps: from the mean and the variance of the depths in a patch, Chebyshev's inequality
// gives an upper bound on how much of the patch is farther than the point. "reduce" cuts off the low
// end of that bound, which hides light that bleeds through where two shadows overlap.
float shadowVariance(int tile, vec3 p, float size, int radius, float reduce) {
  LightView view = lightView(tile);
  vec3 l = toLight(view, p);
  if (outsideLight(l)) return 1.0;
  vec4 m = blurredMoments(tile, l.xy * size, size, radius);
  if (l.z <= m.x) return 1.0;
  float variance = max(m.y - m.x * m.x, 2e-6);
  float gap = l.z - m.x;
  float bound = variance / (variance + gap * gap);
  return saturate((bound - reduce) / (1.0 - reduce));
}

// Exponential shadow maps: store exp(c * depth), blur it, and compare by multiplying. The test turns
// into a smooth falloff. A larger c is sharper, but too large a c overflows the numbers.
float shadowExponential(int tile, vec3 p, float size, int radius, float sharpness) {
  LightView view = lightView(tile);
  vec3 l = toLight(view, p);
  if (outsideLight(l)) return 1.0;
  vec2 base = floor(l.xy * size - 0.5);
  vec2 f = l.xy * size - 0.5 - base;
  float sum = 0.0;
  float total = 0.0;
  for (int y = -radius; y <= radius + 1; y++) {
    for (int x = -radius; x <= radius + 1; x++) {
      float wx = x == -radius ? 1.0 - f.x : (x == radius + 1 ? f.x : 1.0);
      float wy = y == -radius ? 1.0 - f.y : (y == radius + 1 ? f.y : 1.0);
      // The point's own depth is taken out before the exponent, which keeps the numbers small.
      sum += exp(sharpness * (texelDepth(tile, base + vec2(float(x), float(y)), size) - l.z)) * wx * wy;
      total += wx * wy;
    }
  }
  return saturate(sum / total);
}

// Moment shadow maps: four moments in place of two. They pin the depths in a patch down much better,
// so far less light bleeds. This is the four-moment solution of Peters and Klein.
float shadowMoment(int tile, vec3 p, float size, int radius) {
  LightView view = lightView(tile);
  vec3 l = toLight(view, p);
  if (outsideLight(l)) return 1.0;
  vec4 b = mix(blurredMoments(tile, l.xy * size, size, radius), vec4(0.5), 3e-5);
  vec3 z;
  z.x = l.z - 0.002;
  float l32d22 = b.z - b.x * b.y;
  float d22 = b.y - b.x * b.x;
  float squaredVariance = b.w - b.y * b.y;
  float d33d22 = dot(vec2(squaredVariance, -l32d22), vec2(d22, l32d22));
  float invD22 = 1.0 / d22;
  float l32 = l32d22 * invD22;
  vec3 c = vec3(1.0, z.x, z.x * z.x);
  c.y -= b.x;
  c.z -= b.y + l32 * c.y;
  c.y *= invD22;
  c.z *= d22 / d33d22;
  c.y -= l32 * c.z;
  c.x -= dot(c.yz, b.xy);
  float pq = c.y / c.z;
  float q = c.x / c.z;
  float root = sqrt(max(pq * pq * 0.25 - q, 0.0));
  z.y = -pq * 0.5 - root;
  z.z = -pq * 0.5 + root;
  vec4 pick = z.z < z.x ? vec4(z.y, z.x, 1.0, 1.0) : (z.y < z.x ? vec4(z.x, z.y, 0.0, 1.0) : vec4(0.0));
  float quotient = (pick.x * z.z - b.x * (pick.x + z.z) + b.y) / ((z.z - pick.y) * (z.x - z.y));
  return 1.0 - saturate(pick.z + pick.w * quotient);
}

// The map itself as a picture, for a view "from the light": near is white, far is dark.
vec3 shadowMapPicture(vec2 uv) {
  return vec3(1.0 - texelFetch(u_shadow, ivec2(uv * u_res), 0).r);
}
