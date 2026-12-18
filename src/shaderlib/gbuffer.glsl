#include "camera"
// Reads the G-buffer targets that the shared G-buffer pass writes.
//   u_gcolor  rgb = lit colour without reflections, a = 1 / view depth (0 = sky)
//   u_gnormal xyz = world normal, a = roughness
//   u_gmat    rgb = specular colour, a = material id
//   u_galbedo rgb = diffuse colour
struct GPixel {
  bool hit;
  vec3 color;
  float invZ;
  vec3 p;
  vec3 n;
  vec3 v;
  float rough;
  vec3 f0;
  vec3 diffuse;
};

GPixel readGBuffer(vec2 fragCoord) {
  ivec2 c = ivec2(fragCoord);
  vec4 g0 = texelFetch(u_gcolor, c, 0);
  vec4 g1 = texelFetch(u_gnormal, c, 0);
  vec4 g2 = texelFetch(u_gmat, c, 0);
  GPixel g;
  g.hit = g0.a > 0.0;
  g.color = g0.rgb;
  g.invZ = g0.a;
  g.p = camUnproject(fragCoord / u_res, 1.0 / max(g0.a, 1e-6));
  g.n = g1.xyz;
  g.v = normalize(camPos() - g.p);
  g.rough = g1.a;
  g.f0 = g2.rgb;
  g.diffuse = texelFetch(u_galbedo, c, 0).rgb;
  return g;
}
