// The sun and the sky. A scene sets these macros before the include to change the time of day.
#ifndef SUN_DIR
#define SUN_DIR normalize(vec3(0.45, 0.8, 0.55))
#endif
#ifndef SUN_COL
#define SUN_COL vec3(3.2, 3.0, 2.7)
#endif
#ifndef SKY_ZENITH
#define SKY_ZENITH vec3(0.2, 0.42, 0.9)
#endif
#ifndef SKY_HORIZON
#define SKY_HORIZON vec3(0.75, 0.85, 1.0)
#endif
#ifndef SKY_GROUND
#define SKY_GROUND vec3(0.35, 0.33, 0.3)
#endif

// The sky without the sun's disc. A bounced ray that gets out gathers this: the sun is added
// on its own, with its shadow.
vec3 skyDome(vec3 rd) {
  vec3 c = mix(SKY_HORIZON, SKY_ZENITH, pow(max(rd.y, 0.0), 0.5));
  return mix(c, SKY_GROUND, smoothstep(0.0, -0.15, rd.y));
}

vec3 sky(vec3 rd) {
  vec3 c = skyDome(rd);
  float toSun = max(dot(rd, SUN_DIR), 0.0);
  c += SUN_COL * (2.0 * pow(toSun, 3000.0) + 0.06 * pow(toSun, 40.0));
  return c;
}

// Soft light from the whole sky, for a surface that faces along n.
vec3 ambientLight(vec3 n) {
  return mix(SKY_GROUND * 0.28, SKY_ZENITH * 0.25 + SKY_HORIZON * 0.22, 0.5 + 0.5 * n.y);
}
