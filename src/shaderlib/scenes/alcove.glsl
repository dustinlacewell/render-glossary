// A thick white wall with a wide, deep alcove and two things inside it.
// The sky is blue overhead and warm at the horizon. The ground below gives almost no light.
// A point inside the alcove sees only the horizon, whatever way its surface faces.
#define SUN_DIR normalize(vec3(0.3, 0.6, 0.75))
#define SUN_COL vec3(0.0)
#define SKY_ZENITH vec3(0.12, 0.3, 0.95)
#define SKY_HORIZON vec3(0.95, 0.6, 0.3)
#define SKY_GROUND vec3(0.05, 0.05, 0.06)
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
  float wall = sdBox(p - vec3(0.0, 1.6, -1.0), vec3(4.0, 1.6, 1.0));
  float alcove = sdBox(p - vec3(0.0, 1.3, -0.5), vec3(1.7, 0.6, 0.9));
  d = nearer(d, vec2(max(wall, -alcove), 1.0));
  d = nearer(d, vec2(length(p - vec3(-0.7, 1.0, -0.7)) - 0.3, 1.0));
  d = nearer(d, vec2(sdBox(p - vec3(0.7, 0.95, -0.75), vec3(0.3, 0.25, 0.25)), 1.0));
  return d;
}

Surface surfaceOf(int id, vec3 p) {
  return matte(vec3(0.8));
}

#include "shading"
