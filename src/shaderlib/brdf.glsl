#include "common"
// Microfacet terms. "a" is roughness squared.

vec3 fresnelSchlick(float cosTheta, vec3 f0) {
  return f0 + (1.0 - f0) * pow(1.0 - saturate(cosTheta), 5.0);
}

float distributionGGX(float nh, float a) {
  float a2 = a * a;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d);
}

// Smith visibility, Schlick form. It includes the 1 / (4 nl nv) factor.
float visibilitySmith(float nv, float nl, float a) {
  float k = a * 0.5;
  return 0.25 / ((nv * (1.0 - k) + k) * (nl * (1.0 - k) + k));
}

// A half vector in tangent space, drawn from the GGX distribution.
vec3 sampleGGX(vec2 xi, float a) {
  float phi = 2.0 * PI * xi.x;
  float cosTheta = sqrt((1.0 - xi.y) / (1.0 + (a * a - 1.0) * xi.y));
  float sinTheta = sqrt(max(0.0, 1.0 - cosTheta * cosTheta));
  return vec3(sinTheta * cos(phi), sinTheta * sin(phi), cosTheta);
}

// A reflection direction for a rough surface: mirror the view about a random facet.
// A result that would point into the surface is flipped back out, so no light is lost.
vec3 sampleReflection(vec3 v, vec3 n, float rough, vec2 xi) {
  vec3 r = reflect(-v, basisFrom(n) * sampleGGX(xi, rough * rough));
  float below = dot(r, n);
  return below < 0.0 ? r - 2.0 * below * n : r;
}

// Sharp reflections are wrong on rough surfaces. This fades them out as roughness rises.
float reflectionFade(float rough) { return smoothstep(0.9, 0.3, rough); }

// How much of an environment reflection a surface returns, as a fitted curve.
vec3 envBRDFApprox(vec3 f0, float rough, float nv) {
  const vec4 c0 = vec4(-1.0, -0.0275, -0.572, 0.022);
  const vec4 c1 = vec4(1.0, 0.0425, 1.04, -0.04);
  vec4 r = rough * c0 + c1;
  float a004 = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a004 + r.zw;
  return f0 * ab.x + ab.y;
}
