import type { DemoSpec } from '../types.ts';

/** The side of a group of rays, in pixels. */
const GROUP = 32;

const demo: DemoSpec = {
  camera: {
    target: [0, 1.4, 0],
    distance: 6.8,
    focal: 2.2,
    yaw: 0,
    pitch: 0.1,
    yawRange: [-0.5, 0.5],
    pitchRange: [0.0, 0.4],
  },
  compare: { control: 'sorted', off: 0 },
  caption: 'Each colour is one hit shader. Each pixel shows the shader that its bounced ray must run.',
  single: true,
  controls: [{ kind: 'toggle', id: 'sorted', label: 'Rays sorted by shader', value: true }],
  passes: [
    {
      // One bounce for each pixel. The result is which shader the bounced ray must run.
      target: 'runs',
      fragment: `
#include "rayscenes/lamproom"
#include "camera"
#include "pathtrace"
const int NOTHING = 7;

// The room's walls run three different shaders: orange, teal and white.
int shaderOf(Hit h, vec3 p) {
  if (h.t < 0.0) return NOTHING;
  if (h.id != ROOM_WALLS) return h.id;
  return p.x < -2.99 ? 5 : p.x > 2.99 ? 6 : 0;
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  Hit h = intersect(ro, rd);
  int shader = NOTHING;
  if (h.t > 0.0) {
    vec3 p = ro + rd * h.t;
    vec3 n = faceRay(h, rd);
    Matter m = matterOf(h.id, p);
    if (m.kind == LAMP) shader = ROOM_LAMP;
    else {
      vec3 next = m.kind == MIRROR ? reflect(rd, n) : cosineDirection(n, rand2(gl_FragCoord.xy, u_frame));
      Hit second = intersect(p + n * 1e-3, next);
      shader = shaderOf(second, p + n * 1e-3 + next * second.t);
    }
  }
  fragColor = vec4(float(shader), 0.0, 0.0, 1.0);
}`,
    },
    {
      // Count the rays of each shader in every group. Only one pixel of a group does the count.
      inputs: ['runs'],
      target: ['countLo', 'countHi'],
      fragment: `
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  if (here.x % ${GROUP} != 0 || here.y % ${GROUP} != 0) return;
  vec4 lo = vec4(0.0);
  vec4 hi = vec4(0.0);
  for (int y = 0; y < ${GROUP}; y++)
    for (int x = 0; x < ${GROUP}; x++) {
      int shader = int(texelFetch(u_runs, min(here + ivec2(x, y), ivec2(u_res) - 1), 0).x);
      if (shader < 4) lo[shader] += 1.0;
      else hi[shader - 4] += 1.0;
    }
  fragColor = lo;
  fragColor1 = hi;
}`,
    },
    {
      inputs: ['runs', 'countLo', 'countHi'],
      fragment: `
#include "common"
vec3 shaderColour(int shader) {
  if (shader == 0) return vec3(0.78, 0.77, 0.74);
  if (shader == 1) return vec3(1.0, 0.95, 0.6);
  if (shader == 2) return vec3(0.85, 0.72, 0.15);
  if (shader == 3) return vec3(0.55, 0.3, 0.85);
  if (shader == 4) return vec3(0.25, 0.75, 0.4);
  if (shader == 5) return vec3(0.9, 0.42, 0.1);
  if (shader == 6) return vec3(0.1, 0.55, 0.6);
  return vec3(0.05);
}

void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  ivec2 inGroup = here % ${GROUP};
  int shader = int(texelFetch(u_runs, here, 0).x);
  if (u_sorted > 0.5) {
    // The GPU runs a group of rays together. Sorted, the rays that need the same shader sit side by
    // side, so the GPU runs one shader at a time and its caches stay warm.
    ivec2 corner = here - inGroup;
    vec4 lo = texelFetch(u_countLo, corner, 0);
    vec4 hi = texelFetch(u_countHi, corner, 0);
    float place = float((${GROUP - 1} - inGroup.y) * ${GROUP} + inGroup.x);
    float before = 0.0;
    shader = 7;
    for (int i = 0; i < 8; i++) {
      before += i < 4 ? lo[i] : hi[i - 4];
      if (place < before) {
        shader = i;
        break;
      }
    }
  }
  vec3 col = shaderColour(shader);
  // Thin lines mark the groups.
  if (inGroup.x == 0 || inGroup.y == 0) col *= 0.55;
  fragColor = vec4(col, 0.0);
}`,
    },
  ],
};

export default demo;
