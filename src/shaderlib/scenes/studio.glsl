// A wall with a large framed mirror, and four props on a wooden floor in front of it.
// Define NO_MIRROR_WALL to leave the wall out, for the camera that looks from behind it.
#define SUN_DIR normalize(vec3(0.2, 0.85, 0.5))
#define GROUND_Y 0.0
#include "surface"
#include "sdf"
#include "sky"

// The mirror lies in the plane z = MIRROR_Z.
const float MIRROR_Z = -3.0;

vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 0.0);
#ifndef NO_MIRROR_WALL
  d = nearer(d, vec2(sdBox(p - vec3(0.0, 1.6, MIRROR_Z - 0.15), vec3(3.4, 1.6, 0.15)), 1.0));
#endif
  d = nearer(d, vec2(length(p - vec3(-1.3, 0.55, -1.2)) - 0.55, 2.0));
  vec3 q = p - vec3(1.2, 0.47, -0.9);
  q.xz = mat2(0.8, -0.6, 0.6, 0.8) * q.xz;
  d = nearer(d, vec2(sdBox(q, vec3(0.45)) - 0.02, 3.0));
  d = nearer(d, vec2(sdCylinder(p - vec3(0.0, 0.7, -2.0), 0.3, 0.7), 4.0));
  d = nearer(d, vec2(length(p - vec3(2.2, 0.3, 0.4)) - 0.3, 5.0));
  return d;
}

bool onMirrorWall(int id, vec3 p) { return id == 1 && p.z > MIRROR_Z - 0.02; }
bool isMirror(int id, vec3 p) { return onMirrorWall(id, p) && abs(p.x) < 2.8 && p.y > 0.3 && p.y < 2.9; }
bool isFrame(int id, vec3 p) {
  return onMirrorWall(id, p) && !isMirror(id, p) && abs(p.x) < 2.9 && p.y > 0.2 && p.y < 3.0;
}

Surface surfaceOf(int id, vec3 p) {
  if (id == 0) {
    float plank = 0.85 + 0.15 * hash12(vec2(floor(p.x * 2.5), 0.0));
    return Surface(vec3(0.45, 0.3, 0.18) * plank, 0.5, 0.0, vec3(0.0));
  }
  if (id == 1) return matte(isFrame(id, p) ? vec3(0.06) : vec3(0.8));
  if (id == 2) return Surface(vec3(0.8, 0.12, 0.1), 0.4, 0.0, vec3(0.0));
  if (id == 3) return matte(vec3(0.9, 0.7, 0.1));
  if (id == 4) return matte(vec3(0.12, 0.3, 0.85));
  return matte(vec3(0.15, 0.6, 0.2));
}

#include "shading"
