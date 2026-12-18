import type { DemoSpec } from '../types.ts';

const SCENE = `
#define BOUNCE_RAYS 1
#include "scenes/sunroom"
#include "view"
#include "bounce"`;

const demo: DemoSpec = {
  camera: {
    target: [0.6, 1.2, -0.4],
    distance: 7,
    focal: 2.2,
    yaw: -0.2,
    pitch: 0.15,
    yawRange: [-0.5, 0.4],
    pitchRange: [0.03, 0.5],
  },
  compare: { control: 'reuse', off: 0 },
  averageWhile: 'average',
  controls: [
    { kind: 'choice', id: 'reuse', label: 'Each pixel uses', options: ['Its own ray only', 'Its neighbours\' rays too'], value: 1 },
    { kind: 'toggle', id: 'average', label: 'Average frames', value: false },
  ],
  passes: [
    {
      // One ray for each pixel. The pixel keeps where the ray landed and the light it found there.
      target: ['sampleHit', 'sampleLight', 'sampleSurface'],
      fragment: `${SCENE}
void main() {
  cutaway = true;
  Primary h = primaryHit(gl_FragCoord.xy);
  cutaway = false;
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0);
  fragColor2 = vec4(0.0);
  if (!h.hit) return;
  vec3 ro = h.p + h.n * 0.01;
  vec3 rd = cosineDirection(h.n, rayRandom(gl_FragCoord.xy, 0));
  int id;
  float t = trace(ro, rd, id);
  vec3 landed = ro + rd * (t < 0.0 ? 100.0 : t);
  vec3 light = skyDome(rd);
  if (t >= 0.0) {
    vec3 n = normalAt(landed);
    Surface s = surfaceOf(id, landed);
    light = sunBounce(landed, n, s) + s.emit + s.albedo * gatheredLight(landed, n, 1, gl_FragCoord.xy + 31.0);
  }
  fragColor = vec4(landed, 1.0);
  fragColor1 = vec4(light, 0.0);
  fragColor2 = vec4(h.n, distance(h.p, camPos()));
}`,
    },
    {
      inputs: ['sampleHit', 'sampleLight', 'sampleSurface'],
      fragment: `${SCENE}
const int NEIGHBOURS = 16;
// How far away a neighbour may be, in pixels.
const float REACH = 30.0;

float brightness(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// Resampling. The pixel looks at the samples of pixels near it that lie on the same surface.
// It keeps one of them, with a chance in proportion to the light that the sample carries.
// The kept sample is then scaled so that the average over many frames stays right.
// One more ray checks that this pixel can see the place where the kept sample landed.
vec3 resampled(Primary h, float depth) {
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec3 keptLight = vec3(0.0);
  vec3 keptPoint = vec3(0.0);
  float keptWeight = 0.0;
  float total = 0.0;
  float used = 0.0;
  for (int i = 0; i <= NEIGHBOURS; i++) {
    vec2 xi = rand2(gl_FragCoord.xy + 7.7, u_frame, i, NEIGHBOURS + 1);
    vec2 offset = i == 0 ? vec2(0.0) : REACH * sqrt(xi.x) * vec2(cos(2.0 * PI * xi.y), sin(2.0 * PI * xi.y));
    ivec2 at = clamp(here + ivec2(offset), ivec2(0), ivec2(u_res) - 1);
    vec4 surface = texelFetch(u_sampleSurface, at, 0);
    if (dot(surface.xyz, h.n) < 0.9 || abs(surface.w - depth) > 0.1 * depth) continue;
    used += 1.0;
    vec3 point = texelFetch(u_sampleHit, at, 0).xyz;
    vec3 light = texelFetch(u_sampleLight, at, 0).rgb;
    float weight = dot(normalize(point - h.p), h.n) > 0.0 ? brightness(light) : 0.0;
    total += weight;
    if (hash12(gl_FragCoord.xy + float(i) * 3.3 + u_frame) * total < weight) {
      keptLight = light;
      keptPoint = point;
      keptWeight = weight;
    }
  }
  if (keptWeight <= 0.0) return vec3(0.0);
  vec3 toward = normalize(keptPoint - h.p);
  int id;
  float t = trace(h.p + h.n * 0.02, toward, id);
  bool seen = t < 0.0 || t > distance(keptPoint, h.p) - 0.15;
  return seen ? keptLight * (total / used) / keptWeight : vec3(0.0);
}

void main() {
  cutaway = true;
  Primary h = primaryHit(gl_FragCoord.xy);
  cutaway = false;
  vec3 col = sky(-h.v);
  if (h.hit) {
    vec3 gathered = u_reuse > 0.5
      ? resampled(h, distance(h.p, camPos()))
      : texelFetch(u_sampleLight, ivec2(gl_FragCoord.xy), 0).rgb;
    col = shadeGathered(h.p, h.n, h.v, h.s, gathered);
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
