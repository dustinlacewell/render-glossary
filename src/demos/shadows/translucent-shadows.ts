import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.3, 0.5, 0.6],
    distance: 6.4,
    focal: 2.2,
    yaw: 0.35,
    pitch: 0.55,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'on', off: 0 },
  controls: [{ kind: 'toggle', id: 'on', label: 'Translucent shadows', value: true }],
  passes: [
    {
      fragment: `
#include "scenes/glass"
#include "camera"
// The colour of sunlight that reaches a point. A solid thing stops it. Glass lets it through, tinted.
vec3 sunThrough(vec3 p, vec3 n) {
  vec3 light = vec3(1.0);
  vec3 from = p + n * 0.01;
  for (int i = 0; i < 4; i++) {
    int id;
    float t = trace(from, SUN_DIR, id);
    if (t < 0.0) return light;
    vec3 tint = u_on > 0.5 ? tintOf(id) : vec3(0.0);
    if (tint == vec3(0.0)) return vec3(0.0);
    light *= tint;
    from += SUN_DIR * (t + 0.06);
  }
  return light;
}

vec3 shade(vec3 p, vec3 n, vec3 v, Surface s) {
  return sunLight(n, v, s) * sunThrough(p, n) + shadeAmbient(n, s);
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  vec3 col = vec3(0.0);
  vec3 through = vec3(1.0);
  // The camera sees through the glass as well: each pane tints what is behind it.
  for (int i = 0; i < 4; i++) {
    int id;
    float t = trace(ro, rd, id);
    if (t < 0.0) {
      col += through * sky(rd);
      break;
    }
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    Surface s = surfaceOf(id, p);
    vec3 tint = tintOf(id);
    if (tint == vec3(0.0)) {
      col += through * shade(p, n, -rd, s);
      break;
    }
    col += through * 0.3 * shade(p, n, -rd, s);
    through *= mix(vec3(1.0), tint, 0.75);
    ro = p + rd * 0.06;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
