#include "brdf"
// What a surface is made of at one point.
struct Surface {
  vec3 albedo;
  float rough;
  float metal;
  vec3 emit;
};

Surface matte(vec3 albedo) { return Surface(albedo, 0.85, 0.0, vec3(0.0)); }
Surface glowing(vec3 colour) { return Surface(vec3(0.0), 0.9, 0.0, colour); }

vec3 specularColor(Surface s) { return mix(vec3(0.04), s.albedo, s.metal); }
