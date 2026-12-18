#include "brdf"
#include "sky"
// A stand-in for an environment map: sky, a ring of bright panels, and a checked ground.
// It depends on direction only, as a cubemap does.
vec3 env(vec3 d) {
  if (d.y < 0.0) {
    vec2 cell = floor(d.xz / -d.y * 1.5);
    vec3 ground = mix(vec3(0.12), vec3(0.3), mod(cell.x + cell.y, 2.0));
    return mix(sky(d), ground, smoothstep(0.0, -0.1, d.y));
  }
  float elevation = asin(d.y);
  float panel = step(0.5, fract(atan(d.z, d.x) * 4.0 / PI)) * step(0.2, elevation) * step(elevation, 0.5);
  return sky(d) + vec3(1.0, 0.9, 0.72) * panel;
}
