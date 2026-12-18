#include "camera"
// What the camera sees first through one pixel. Include this after a scene.
struct Primary {
  bool hit;
  int id;
  vec3 p;
  vec3 n;
  vec3 v;
  Surface s;
};

Primary primaryHit(vec2 fragCoord) {
  Primary h;
  vec3 ro = camPos();
  vec3 rd = camRay(fragCoord);
  float t = trace(ro, rd, h.id);
  h.hit = t >= 0.0;
  h.v = -rd;
  h.p = ro + rd * t;
  h.n = vec3(0.0, 1.0, 0.0);
  h.s = matte(vec3(0.0));
  if (h.hit) {
    h.n = normalAt(h.p);
    h.s = surfaceOf(h.id, h.p);
  }
  return h;
}
