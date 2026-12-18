import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.3, 0.5, 0.4],
    distance: 6.5,
    focal: 2.2,
    yaw: 2.5,
    pitch: 0.45,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'noise', off: 0 },
  // One frame. The grain of that frame is the subject.
  single: true,
  controls: [
    { kind: 'choice', id: 'noise', label: 'Random numbers come from', options: ['White noise', 'Blue noise'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['A soft shadow from one ray', 'The same after a small blur', 'The noise itself'], value: 0 },
  ],
  passes: [
    {
      // Two noise images. White: every pixel is its own random number. Blue: the same, with the slow
      // changes taken out, so that pixels near each other hold different values.
      target: ['white', 'blue'],
      fragment: `
#include "common"
float erf(float x) {
  float x2 = x * x;
  return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732 + 0.147 * x2) / (1.0 + 0.147 * x2)));
}
void main() {
  vec2 here = hash22(gl_FragCoord.xy);
  // Take away the average of the pixels around. What stays is only the fast change.
  vec2 sum = vec2(0.0);
  float weights = 0.0;
  float squares = 0.0;
  for (int y = -3; y <= 3; y++)
    for (int x = -3; x <= 3; x++) {
      float w = exp(-float(x * x + y * y) / 4.5);
      weights += w;
    }
  for (int y = -3; y <= 3; y++)
    for (int x = -3; x <= 3; x++) {
      float w = exp(-float(x * x + y * y) / 4.5) / weights;
      sum += w * hash22(gl_FragCoord.xy + vec2(x, y));
      squares += (x == 0 && y == 0) ? (1.0 - w) * (1.0 - w) : w * w;
    }
  // Spread the values evenly from 0 to 1 again.
  vec2 fast = (here - sum) / sqrt(squares / 12.0);
  fragColor = vec4(here, 0.0, 1.0);
  fragColor1 = vec4(0.5 + 0.5 * erf(fast.x * 0.7071), 0.5 + 0.5 * erf(fast.y * 0.7071), 0.0, 1.0);
}`,
    },
    {
      // One shadow ray for each pixel, toward a random point of a wide sun. Once for each noise image.
      inputs: ['white', 'blue'],
      target: 'shade',
      fragment: `
#include "scenes/yard"
#include "view"
float oneRay(Primary h, vec2 xi) {
  if (dot(h.n, SUN_DIR) <= 0.0) return 0.0;
  int id;
  return trace(h.p + h.n * 0.02, coneToward(SUN_DIR, cos(0.09), xi), id) < 0.0 ? 1.0 : 0.0;
}
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  fragColor = vec4(1.0, 1.0, -1.0, 0.0);
  if (!h.hit) return;
  ivec2 here = ivec2(gl_FragCoord.xy);
  fragColor = vec4(oneRay(h, texelFetch(u_white, here, 0).xy), oneRay(h, texelFetch(u_blue, here, 0).xy), distance(h.p, camPos()), 0.0);
}`,
    },
    {
      inputs: ['white', 'blue', 'shade'],
      fragment: `
#include "scenes/yard"
#include "view"
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  bool blue = u_noise > 0.5;
  if (u_view > 1.5) {
    // The noise, drawn large enough to see each value.
    ivec2 cell = ivec2(gl_FragCoord.xy / 3.0);
    float v = blue ? texelFetch(u_blue, cell, 0).x : texelFetch(u_white, cell, 0).x;
    fragColor = vec4(vec3(v), 0.0);
    return;
  }
  Primary h = primaryHit(gl_FragCoord.xy);
  if (!h.hit) {
    fragColor = vec4(sky(-h.v), 1.0);
    return;
  }
  vec4 own = texelFetch(u_shade, here, 0);
  float lit = blue ? own.y : own.x;
  if (u_view > 0.5) {
    // A small blur over pixels at the same depth, as a denoiser does.
    float sum = 0.0;
    float weights = 0.0;
    for (int y = -2; y <= 2; y++)
      for (int x = -2; x <= 2; x++) {
        vec4 s = texelFetch(u_shade, clamp(here + ivec2(x, y), ivec2(0), ivec2(u_res) - 1), 0);
        float w = s.z > 0.0 && abs(s.z - own.z) < 0.15 ? 1.0 : 0.0;
        sum += w * (blue ? s.y : s.x);
        weights += w;
      }
    lit = sum / max(weights, 1.0);
  }
  fragColor = vec4(shadeLit(h.n, h.v, h.s, lit), 1.0);
}`,
    },
  ],
};

export default demo;
