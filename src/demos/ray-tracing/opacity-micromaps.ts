import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  compare: { control: 'map', off: 0 },
  caption: 'Green: always a hit. Dark: never a hit. Yellow: the any-hit shader must look at the texture.',
  controls: [
    { kind: 'toggle', id: 'map', label: 'Opacity micromap', value: true },
    { kind: 'slider', id: 'level', label: 'Times each triangle is split', min: 1, max: 6, step: 1, value: 4 },
  ],
  passes: [
    {
      fragment: `
#include "common"

// A sprig of five leaves on a stem. 1 inside a leaf or the stem, 0 in the gaps. p runs from -1 to 1.
float leafShape(vec2 p) {
  float inside = step(abs(p.x - 0.12 * p.y * p.y), 0.035) * step(abs(p.y), 0.95);
  for (int i = 0; i < 5; i++) {
    float side = mod(float(i), 2.0) * 2.0 - 1.0;
    vec2 q = p - vec2(0.0, -0.7 + 0.36 * float(i));
    float angle = side * 0.95;
    q = vec2(cos(angle) * q.x - sin(angle) * q.y, sin(angle) * q.x + cos(angle) * q.y);
    q.y -= 0.36;
    // A leaf: wide in the middle, pointed at both ends.
    float width = 0.2 * (1.0 - pow(abs(q.y) / 0.36, 2.0));
    inside = max(inside, step(abs(q.x), width) * step(abs(q.y), 0.36));
  }
  return inside;
}

// 0 if every point tried in a small triangle is in a gap, 1 if every point is in a leaf, else 0.5.
float stateOf(vec2 a, vec2 b, vec2 c) {
  float inside = 0.0;
  for (int i = 0; i < 16; i++) {
    vec2 w = hash22(vec2(float(i), 3.0));
    if (w.x + w.y > 1.0) w = 1.0 - w;
    inside += leafShape(a + (b - a) * w.x + (c - a) * w.y);
  }
  inside += leafShape(a) + leafShape(b) + leafShape(c);
  return inside < 0.5 ? 0.0 : inside > 18.5 ? 1.0 : 0.5;
}

void main() {
  // The card is a square of two triangles. It fills the height of the picture.
  vec2 p = (2.0 * (gl_FragCoord.xy + u_jitter) - u_res) / u_res.y;
  vec3 col = vec3(0.045);
  if (abs(p.x) < 1.0) {
    // Each split cuts every triangle into four. That gives a grid of squares, each cut along its
    // diagonal into two small triangles.
    float cells = exp2(u_level);
    vec2 q = 0.5 * (p + 1.0) * cells;
    vec2 inCell = fract(q);
    vec2 corner = floor(q);
    bool upper = inCell.y > inCell.x;
    // The three corners of the small triangle that holds this pixel.
    vec2 a = 2.0 * corner / cells - 1.0;
    vec2 b = 2.0 * (corner + vec2(1.0, 1.0)) / cells - 1.0;
    vec2 c = 2.0 * (corner + (upper ? vec2(0.0, 1.0) : vec2(1.0, 0.0))) / cells - 1.0;
    // Without the map, every small triangle is "ask the shader".
    float state = u_map > 0.5 ? stateOf(a, b, c) : 0.5;
    vec3 tint = state < 0.25 ? vec3(0.07, 0.1, 0.16) : state > 0.75 ? vec3(0.16, 0.55, 0.2) : vec3(0.9, 0.7, 0.12);
    float leaf = leafShape(p);
    col = tint * (0.55 + 0.45 * leaf);
    // The edges of the small triangles.
    float edge = min(min(inCell.x, inCell.y), min(1.0 - inCell.x, abs(inCell.x - inCell.y) * 0.7071)) / cells;
    col *= 0.6 + 0.4 * smoothstep(0.0, 0.006, edge);
  }
  fragColor = vec4(col, 0.0);
}`,
    },
  ],
};

export default demo;
