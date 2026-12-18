import type { DemoSpec } from '../types.ts';

const SCENE = `
#define BOUNCE_RAYS 6
#include "scenes/boxroom"
#include "view"
#include "bounce"
const int MOST_LIGHTS = 64;
// The area of the ceiling panel, in square metres.
const float PANEL_AREA = 3.24;`;

const demo: DemoSpec = {
  camera: {
    target: [0, 1.4, 0],
    distance: 7.5,
    focal: 2.2,
    yaw: -0.15,
    pitch: 0.1,
    yawRange: [-0.4, 0.4],
    pitchRange: [0.0, 0.4],
  },
  compare: { control: 'bounce', off: 0 },
  controls: [
    { kind: 'choice', id: 'bounce', label: 'Light', options: ['Straight from the panel', 'With virtual lights'], value: 1 },
    { kind: 'slider', id: 'count', label: 'Virtual lights', min: 4, max: 64, step: 4, value: 16 },
  ],
  passes: [
    {
      // One texel for each virtual light. A ray leaves a point on the panel in a downward direction.
      // Where it lands, a small lamp is placed. It shines with the colour of the surface under it.
      target: ['vplPosition', 'vplNormal', 'vplFlux'],
      fragment: `${SCENE}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  fragColor2 = vec4(0.0);
  if (at.y > 0 || at.x >= MOST_LIGHTS) return;
  float i = float(at.x);
  vec2 onPanel = evenPair(vec2(0.5), i);
  vec2 away = fract(vec2(0.25, 0.6) + i * vec2(0.6180339887, 0.3247179572));
  vec3 ro = vec3((onPanel.x - 0.5) * 1.8, 2.94, (onPanel.y - 0.5) * 1.8);
  vec3 rd = cosineDirection(vec3(0.0, -1.0, 0.0), away);
  int id;
  float t = trace(ro, rd, id);
  if (t < 0.0) return;
  vec3 p = ro + rd * t;
  fragColor = vec4(p, 1.0);
  fragColor1 = vec4(normalAt(p), 0.0);
  fragColor2 = vec4(surfaceOf(id, p).albedo * PANEL, 0.0);
}`,
    },
    {
      inputs: ['vplPosition', 'vplNormal', 'vplFlux'],
      fragment: `${SCENE}
#include "lightprobes"

// Light from the virtual lights. Each frame uses eight of them in turn, and the frames are averaged.
// A light very near to a surface would burn a bright spot into it, so the distance has a floor.
vec3 virtualLight(vec3 p, vec3 n, int count) {
  const int TAPS = 8;
  int stride = max(count / TAPS, 1);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < TAPS; i++) {
    ivec2 at = ivec2((i * stride + int(u_frame)) % count, 0);
    vec4 lamp = texelFetch(u_vplPosition, at, 0);
    if (lamp.a < 0.5) continue;
    vec3 lampNormal = texelFetch(u_vplNormal, at, 0).xyz;
    vec3 toLamp = lamp.xyz - p;
    float away = length(toLamp);
    vec3 w = toLamp / away;
    float facing = max(dot(lampNormal, -w), 0.0) * max(dot(n, w), 0.0);
    if (facing <= 0.0 || !clearBetween(p + n * 0.02, lamp.xyz + lampNormal * 0.02)) continue;
    sum += texelFetch(u_vplFlux, at, 0).rgb * facing / max(away * away, 0.25);
  }
  return sum * PANEL_AREA / float(TAPS);
}

void main() {
  cutaway = true;
  Primary h = primaryHit(gl_FragCoord.xy);
  cutaway = false;
  vec3 col = sky(-h.v);
  int count = int(u_count);
  if (h.hit) {
    vec3 light = gatheredLight(h.p, h.n, 1, gl_FragCoord.xy);
    if (u_bounce > 0.5) light += virtualLight(h.p, h.n, count) / PI;
    col = h.s.albedo * light + h.s.emit;
  }
  if (u_bounce > 0.5) {
    // A dot marks each virtual light.
    vec3 ro = camPos();
    vec3 rd = -h.v;
    float limit = h.hit ? distance(h.p, ro) + 0.06 : 1e9;
    for (int i = 0; i < MOST_LIGHTS; i++) {
      if (i >= count) break;
      vec4 lamp = texelFetch(u_vplPosition, ivec2(i, 0), 0);
      float t = ballHit(ro, rd, lamp.xyz, 0.05);
      if (lamp.a > 0.5 && t > 0.0 && t < limit) col = vec3(1.6, 1.0, 0.15);
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
