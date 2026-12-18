// Ray marching and lighting. Include this after the scene defines map() and surfaceOf().
// A scene with a flat ground at material 0 defines GROUND_Y, so far ground is hit exactly.
#ifndef FAR
#define FAR 60.0
#endif

// Distance along the ray to the first surface, or -1. "id" gets the material.
float trace(vec3 ro, vec3 rd, out int id) {
  id = -1;
  float tEnd = FAR;
  float tGround = -1.0;
#ifdef GROUND_Y
  if (rd.y < -1e-4 && ro.y > GROUND_Y) tGround = (GROUND_Y - ro.y) / rd.y;
  if (tGround > 0.0) tEnd = min(tEnd, tGround);
#endif
  float t = 0.0;
  for (int i = 0; i < 128; i++) {
    vec2 d = map(ro + rd * t);
    if (d.x < 0.0015 * max(t, 1.0)) {
      id = int(d.y);
      // Close the last gap. Without this the stop point wanders in bands across a flat surface.
      for (int k = 0; k < 4; k++) t += map(ro + rd * t).x;
      return t;
    }
    t += d.x;
    if (t > tEnd) break;
  }
  if (tGround > 0.0 && tGround <= FAR) {
    id = 0;
    return tGround;
  }
  return -1.0;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.001, -0.001);
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x +
                   e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}

// A soft shadow from the distance field: march toward the light and remember how close the ray
// came to anything, compared with how far it had gone. A higher sharpness gives a narrower edge.
float fieldShadow(vec3 p, vec3 toLight, float sharpness) {
  float lit = 1.0;
  float t = 0.03;
  float before = 1e10;
  for (int i = 0; i < 40; i++) {
    float h = map(p + toLight * t).x;
    if (h < 0.001) return 0.0;
    // Use the nearest the ray came to a surface between this step and the last one, not only the
    // distance at the step itself. Without this a wide soft edge breaks into bands.
    float y = h * h / (2.0 * before);
    float near = sqrt(max(h * h - y * y, 0.0));
    lit = min(lit, sharpness * near / max(t - y, 1e-4));
    before = h;
    t += clamp(h, 0.02, 0.3);
    if (lit < 0.004 || t > 12.0) break;
  }
  return clamp(lit, 0.0, 1.0);
}

// How narrow the soft edge of the sun's shadow is. A scene may set it first.
#ifndef SUN_SHARPNESS
#define SUN_SHARPNESS 10.0
#endif

float sunShadow(vec3 p) { return fieldShadow(p, SUN_DIR, SUN_SHARPNESS); }

// Light that comes straight from the sun, before any shadow.
vec3 sunLight(vec3 n, vec3 v, Surface s) {
  vec3 diffuse = s.albedo * (1.0 - s.metal);
  float nl = max(dot(n, SUN_DIR), 0.0);
  vec3 h = normalize(v + SUN_DIR);
  float a = max(s.rough * s.rough, 0.002);
  float nv = max(dot(n, v), 1e-3);
  vec3 spec = fresnelSchlick(dot(v, h), specularColor(s)) *
              distributionGGX(max(dot(n, h), 0.0), a) * visibilitySmith(nv, nl, a);
  return (diffuse / PI + spec) * SUN_COL * nl;
}

// Light that comes straight from the sun, with its shadow.
vec3 shadeSun(vec3 p, vec3 n, vec3 v, Surface s) {
  return dot(n, SUN_DIR) > 0.0 ? sunLight(n, v, s) * sunShadow(p + n * 0.01) : vec3(0.0);
}

// Sun, sky ambient and emission, with the sun scaled by a shadow value that the caller worked out.
// 1 is fully lit. 0 is fully in shadow.
vec3 shadeLit(vec3 n, vec3 v, Surface s, float lit) {
  return sunLight(n, v, s) * lit + s.albedo * (1.0 - s.metal) * ambientLight(n) + s.emit;
}

// Soft light from the whole sky. This is the part that ambient occlusion darkens.
vec3 shadeAmbient(vec3 n, Surface s) { return s.albedo * (1.0 - s.metal) * ambientLight(n); }

// Sun, sky ambient and emission. No reflections of the scene.
vec3 shadeDirect(vec3 p, vec3 n, vec3 v, Surface s) {
  return shadeSun(p, n, v, s) + shadeAmbient(n, s) + s.emit;
}

// The same, with the sky light scaled by how open the point is to the sky. 1 is fully open.
vec3 shadeOccluded(vec3 p, vec3 n, vec3 v, Surface s, float openness) {
  return shadeSun(p, n, v, s) + shadeAmbient(n, s) * openness + s.emit;
}

// Light that arrives along a ray: the shaded first hit, or the sky.
vec3 radiance(vec3 ro, vec3 rd) {
  int id;
  float t = trace(ro, rd, id);
  if (t < 0.0) return sky(rd);
  vec3 p = ro + rd * t;
  return shadeDirect(p, normalAt(p), -rd, surfaceOf(id, p));
}
