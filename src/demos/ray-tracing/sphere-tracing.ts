import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.25, 0],
    distance: 5.2,
    focal: 2.3,
    yaw: 0.5,
    pitch: 0.3,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.3],
  },
  compare: { control: 'march', off: 0 },
  caption: { control: 'view', value: 1, text: 'Blue is few steps for that pixel. Red is all the steps allowed.' },
  controls: [
    { kind: 'choice', id: 'march', label: 'Each step is', options: ['The same length', 'As long as the nearest surface is far'], value: 1 },
    { kind: 'slider', id: 'most', label: 'Most steps allowed', min: 16, max: 160, step: 8, value: 48 },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'Steps taken'], value: 0 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/rings"
#include "camera"
// How far the equal steps must reach in all.
const float REACH = 14.0;

// Equal steps. A step that is too long jumps over a thin shape. A step that is short enough costs a lot.
float equalSteps(vec3 ro, vec3 rd, int most, out float steps) {
  float stride = REACH / float(most);
  steps = 0.0;
  for (int i = 0; i < 160; i++) {
    if (i >= most) break;
    steps += 1.0;
    float t = stride * float(i + 1);
    if (map(ro + rd * t).x < 0.0) return t - 0.5 * stride;
  }
  return -1.0;
}

// Sphere tracing. The scene can say how far the nearest surface is from any point.
// The ray can go that far in any direction and not pass through anything. So it does, and asks again.
float sphereSteps(vec3 ro, vec3 rd, int most, out float steps) {
  float t = 0.0;
  steps = 0.0;
  for (int i = 0; i < 160; i++) {
    if (i >= most) break;
    steps += 1.0;
    float d = map(ro + rd * t).x;
    if (d < 0.0015 * max(t, 1.0)) return t;
    t += d;
    if (t > 60.0) break;
  }
  return -1.0;
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  int most = int(u_most);
  float steps;
  float t = u_march > 0.5 ? sphereSteps(ro, rd, most, steps) : equalSteps(ro, rd, most, steps);
  vec3 col = sky(rd);
  if (t > 0.0) {
    vec3 p = ro + rd * t;
    col = shadeDirect(p, normalAt(p), -rd, surfaceOf(int(map(p).y), p));
  }
  if (u_view > 0.5) {
    fragColor = vec4(mix(tonemap(col), heat(steps / float(most)), 0.8), 0.0);
    return;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
