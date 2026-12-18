// Orbit camera. Each demo sets its own target, distance and lens. u_cam holds yaw and pitch.
// u_jitter moves the whole pixel grid by part of a pixel. The runner changes it each frame and
// averages the frames, which smooths every edge.
// u_prevCam holds the yaw and pitch of the frame before, for passes that keep history.
vec3 camPosAt(vec2 cam) {
  float cp = cos(cam.y);
  return u_camTarget + u_camDist * vec3(sin(cam.x) * cp, sin(cam.y), cos(cam.x) * cp);
}

// Columns are right, up, forward.
mat3 camBasisAt(vec2 cam) {
  vec3 f = normalize(u_camTarget - camPosAt(cam));
  vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)));
  return mat3(r, cross(r, f), f);
}

vec3 camPos() { return camPosAt(u_cam); }
mat3 camBasis() { return camBasisAt(u_cam); }

vec3 camRay(vec2 fragCoord) {
  vec2 p = (2.0 * (fragCoord + u_jitter) - u_res) / u_res.y;
  return normalize(camBasis() * vec3(p, u_camFocal));
}

vec3 camProjectAt(vec3 world, vec2 cam) {
  vec3 v = (world - camPosAt(cam)) * camBasisAt(cam);
  vec2 p = v.xy / v.z * u_camFocal;
  return vec3(((p * u_res.y + u_res) * 0.5 - u_jitter) / u_res, v.z);
}

// World point to screen: xy is uv in 0..1, z is view depth.
vec3 camProject(vec3 world) { return camProjectAt(world, u_cam); }

// The same for the camera of the frame before.
vec3 camProjectBefore(vec3 world) { return camProjectAt(world, u_prevCam); }

// Screen uv and view depth back to a world point.
vec3 camUnproject(vec2 uv, float viewZ) {
  vec2 p = (2.0 * (uv * u_res + u_jitter) - u_res) / u_res.y;
  return camPos() + camBasis() * (vec3(p / u_camFocal, 1.0) * viewZ);
}
