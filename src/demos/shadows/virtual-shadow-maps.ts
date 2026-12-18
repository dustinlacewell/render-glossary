import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0.2, 0.3, -1.5],
    distance: 7,
    focal: 1.9,
    yaw: -0.3,
    pitch: 0.28,
    yawRange: [-0.7, 0.7],
    pitchRange: [0.1, 0.9],
  },
  compare: { control: 'method', off: 0 },
  caption: { control: 'view', value: 1, text: 'Each square is one page of the map. Each colour is one level of detail.' },
  controls: [
    { kind: 'choice', id: 'method', label: 'Shadow map', options: ['One fixed map', 'Virtual'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'Pages'], value: 0 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/road"
#include "view"
#define SHADOW_COLS 1
#define SHADOW_ROWS 1
#include "lightview"
// One view of the sun over the whole road, 80 metres wide.
LightView lightView(int tile) { return sunView(vec3(0.0, 0.0, -30.0), 40.0, 140.0); }

const float FIXED_SIZE = 512.0;
const float PAGE = 128.0;

// The map size at which one texel covers about one pixel at this point: the next power of two.
float sizeFor(vec3 p) {
  float pixel = distance(p, camPos()) * 2.0 / (u_camFocal * u_res.y);
  return exp2(clamp(ceil(log2(80.0 / pixel)), 9.0, 16.0));
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    LightView view = lightView(0);
    float size = u_method > 0.5 ? sizeFor(h.p) : FIXED_SIZE;
    float texel = 80.0 / size;
    // A surface that the sun only grazes changes depth fast across one texel, so it needs more bias.
    float facing = max(dot(h.n, SUN_DIR), 0.0);
    float slope = min(sqrt(1.0 - facing * facing) / max(facing, 0.05), 10.0);
    float bias = texel * (0.5 + slope);
    vec3 l = toLight(view, h.p + h.n * texel);
    // The texel a map of this size would hold. A virtual map stores only the pages that some pixel asks for,
    // so it can be this fine without the memory. Here the texel is worked out on the spot.
    vec2 centre = (floor(l.xy * size) + 0.5) / size;
    float stored = lightDepthThrough(view, centre * 2.0 - 1.0);
    float lit = step(l.z - bias / view.range, stored);
    col = shadeLit(h.n, h.v, h.s, lit);
    if (u_view > 0.5) {
      float level = log2(size) - 9.0;
      vec3 tint = 0.5 + 0.5 * cos(level * 1.3 + vec3(0.0, 2.1, 4.2));
      vec2 page = floor(l.xy * size / PAGE);
      col *= tint * (0.8 + 0.2 * mod(page.x + page.y, 2.0));
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
