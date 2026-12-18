import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.9, 0],
    distance: 7,
    focal: 2.6,
    yaw: 0,
    pitch: 0.12,
    yawRange: [-0.9, 0.9],
    pitchRange: [0, 0.9],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Lookup', options: ['Sharp map', 'Prefiltered'], value: 1 },
    { kind: 'slider', id: 'rough', label: 'Roughness', min: 0.05, max: 0.9, step: 0.01, value: 0.4 },
  ],
  passes: [
    {
      fragment: `
#include "environment"
#include "camera"
// Three balls in a row. Returns the distance and sets the normal.
float balls(vec3 ro, vec3 rd, inout vec3 n) {
  float best = -1.0;
  for (int i = 0; i < 3; i++) {
    vec3 c = vec3(float(i - 1) * 2.1, 0.9, 0.0);
    vec3 o = ro - c;
    float b = dot(o, rd);
    float disc = b * b - dot(o, o) + 0.9 * 0.9;
    if (disc < 0.0) continue;
    float t = -b - sqrt(disc);
    if (t > 0.0 && (best < 0.0 || t < best)) {
      best = t;
      n = normalize(ro + rd * t - c);
    }
  }
  return best;
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  vec3 n = vec3(0.0, 1.0, 0.0);
  float t = balls(ro, rd, n);
  vec3 col = env(rd);
  if (t > 0.0) {
    const vec3 f0 = vec3(0.95, 0.93, 0.88);
    // Prefiltering averages the environment over the reflection lobe ahead of time.
    // Here one direction in the lobe is read each frame, and the frames are averaged.
    float rough = u_method > 0.5 ? u_rough : 0.0;
    vec3 r = sampleReflection(-rd, n, rough, rand2(gl_FragCoord.xy, u_frame));
    col = fresnelSchlick(dot(n, -rd), f0) * env(r);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
