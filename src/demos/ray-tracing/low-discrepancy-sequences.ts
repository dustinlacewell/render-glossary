import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  compare: { control: 'points', off: 0 },
  controls: [
    { kind: 'choice', id: 'points', label: 'Points from', options: ['Random numbers', 'A Halton sequence', 'The golden ratio sequence'], value: 1 },
    { kind: 'slider', id: 'count', label: 'Points', min: 16, max: 1024, step: 16, value: 256 },
  ],
  passes: [
    {
      fragment: `
#include "common"
// Halton: write the count in a number base, then mirror its digits about the point.
float halton(int index, int base) {
  float value = 0.0;
  float scale = 1.0 / float(base);
  for (int i = 0; i < 12; i++) {
    if (index == 0) break;
    value += float(index % base) * scale;
    index /= base;
    scale /= float(base);
  }
  return value;
}

vec2 pointOf(int i) {
  if (u_points < 0.5) return hash22(vec2(float(i), 17.0));
  if (u_points < 1.5) return vec2(halton(i + 1, 2), halton(i + 1, 3));
  return evenPair(vec2(0.5), float(i));
}

void main() {
  // The whole picture is one unit square, stretched. Each side of the divider shows its own half.
  vec2 here = gl_FragCoord.xy + u_jitter;
  float nearest = 1e9;
  for (int i = 0; i < 1024; i++) {
    if (float(i) >= u_count) break;
    nearest = min(nearest, distance(here, pointOf(i) * u_res));
  }
  float dot_ = 1.0 - smoothstep(2.2, 3.4, nearest);
  fragColor = vec4(mix(vec3(0.05, 0.06, 0.08), vec3(1.0, 0.82, 0.4), dot_), 0.0);
}`,
    },
  ],
};

export default demo;
