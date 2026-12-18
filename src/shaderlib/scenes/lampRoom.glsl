// A closed room lit by one bare lamp in the middle, with a post, a crate and a ball around it.
// A lamp shines in every direction, so its shadows go in every direction too.
#define SUN_DIR normalize(vec3(0.3, 0.8, 0.5))
#define SUN_COL vec3(0.0)
#define SKY_ZENITH vec3(0.02)
#define SKY_HORIZON vec3(0.02)
#define SKY_GROUND vec3(0.02)
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

const vec3 LAMP = vec3(0.0, 1.5, 0.0);

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  // The room is a box with the inside cut out. The near wall is left off so the camera can see in.
  float shell = max(sdBox(p - vec3(0.0, 1.5, -0.5), vec3(3.2, 1.6, 3.2)), -sdBox(p - vec3(0.0, 1.5, 0.0), vec3(3.0, 1.5, 3.6)));
  d = nearer(d, vec2(shell, 1.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(-1.3, 0.9, -0.9), 0.1, 0.9), 2.0));
  d = nearer(d, vec2(sdBox(p - vec3(1.2, 0.35, -1.1), vec3(0.35)) - 0.01, 3.0));
  d = nearer(d, vec2(length(p - vec3(0.9, 0.3, 1.0)) - 0.3, 4.0));
  d = nearer(d, vec2(sdBox(p - vec3(-1.4, 0.25, 1.1), vec3(0.5, 0.25, 0.2)), 3.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) return matte(vec3(0.6, 0.56, 0.5));
  if (id == 1) return matte(vec3(0.72, 0.7, 0.66));
  if (id == 2) return matte(vec3(0.3, 0.3, 0.33));
  if (id == 3) return matte(vec3(0.7, 0.5, 0.3));
  return matte(vec3(0.75, 0.25, 0.2));
}

#include "shading"
