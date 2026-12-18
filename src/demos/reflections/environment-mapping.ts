import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0, 0],
    distance: 4.6,
    focal: 2.4,
    yaw: 0.5,
    pitch: 0.15,
    yawRange: [-3.14, 3.14],
    pitchRange: [-0.6, 1.2],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Environment map', value: true },
  ],
  passes: [
    {
      fragment: `
#include "environment"
#include "camera"
float smoothMin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// One smooth object with many curves, so the reflection bends across it.
float blob(vec3 p) {
  float d = length(p) - 0.9;
  d = smoothMin(d, length(p - vec3(0.9, 0.5, 0.2)) - 0.55, 0.4);
  d = smoothMin(d, length(p - vec3(-0.8, -0.3, 0.5)) - 0.6, 0.4);
  d = smoothMin(d, length(p - vec3(0.1, -0.7, -0.7)) - 0.5, 0.4);
  d = smoothMin(d, length(vec2(length(p.xz) - 1.5, p.y + 0.2)) - 0.16, 0.25);
  return d;
}

vec3 blobNormal(vec3 p) {
  vec2 e = vec2(0.001, -0.001);
  return normalize(e.xyy * blob(p + e.xyy) + e.yyx * blob(p + e.yyx) + e.yxy * blob(p + e.yxy) + e.xxx * blob(p + e.xxx));
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  vec3 col = env(rd);
  float t = 0.0;
  for (int i = 0; i < 96; i++) {
    float d = blob(ro + rd * t);
    if (d < 0.001) {
      vec3 n = blobNormal(ro + rd * t);
      const vec3 f0 = vec3(0.95);
      vec3 plain = f0 * (0.08 + 0.5 * max(dot(n, SUN_DIR), 0.0));
      // The whole lookup: mirror the view direction, read the map in that direction.
      vec3 mapped = fresnelSchlick(dot(n, -rd), f0) * env(reflect(rd, n));
      col = u_on > 0.5 ? mapped : plain;
      break;
    }
    t += d;
    if (t > 12.0) break;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
