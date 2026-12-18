import type { DemoSpec } from '../types.ts';

const SCENE = `
#include "scenes/alley"
#include "view"
#define SHADOW_COLS 1
#define SHADOW_ROWS 1
#include "lightview"
// The sun's view of a square of ground 10 metres wide.
LightView lightView(int tile) { return sunView(vec3(0.0, 0.5, 0.0), 5.0, 24.0); }`;

const demo: DemoSpec = {
  camera: {
    target: [0, 0.9, 0],
    distance: 9.5,
    focal: 2.2,
    yaw: 0.45,
    pitch: 0.45,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.15, 1.2],
  },
  compare: { control: 'bounce', off: 0 },
  caption: { control: 'view', value: 1, text: 'What the sun sees. Each texel also stores where its surface is and which way it faces.' },
  controls: [
    { kind: 'choice', id: 'bounce', label: 'Light', options: ['Sun and flat ambient', 'With the map\'s bounce'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit picture', 'Map: colour of the light', 'Map: surface direction'], value: 0 },
  ],
  passes: [
    {
      // A shadow map with more in it. Each texel holds the lit point, its normal, and the light it sends back.
      target: ['rsmPosition', 'rsmNormal', 'rsmFlux'],
      fragment: `${SCENE}
void main() {
  vec3 ro;
  vec3 rd;
  lightRay(lightView(0), gl_FragCoord.xy / u_res * 2.0 - 1.0, ro, rd);
  int id;
  float t = trace(ro, rd, id);
  if (t < 0.0) {
    fragColor = vec4(0.0);
    fragColor1 = vec4(0.0);
    fragColor2 = vec4(0.0);
    return;
  }
  vec3 p = ro + rd * t;
  fragColor = vec4(p, 1.0);
  fragColor1 = vec4(normalAt(p), 0.0);
  fragColor2 = vec4(surfaceOf(id, p).albedo * SUN_COL, 0.0);
}`,
    },
    {
      inputs: ['rsmPosition', 'rsmNormal', 'rsmFlux'],
      fragment: `${SCENE}
const int TAPS = 24;
// How far around a point's own place in the map the taps reach, as a share of the map's width.
const float REACH = 0.3;

// Light that the sunlit texels near p send to p. Each texel acts as a small lamp.
// Nothing checks whether the way between the two is clear.
vec3 mapBounce(vec3 p, vec3 n) {
  vec2 centre = toLight(lightView(0), p).xy;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < TAPS; i++) {
    vec2 xi = rand2(gl_FragCoord.xy, u_frame, i, TAPS);
    vec2 uv = centre + REACH * sqrt(xi.x) * vec2(cos(2.0 * PI * xi.y), sin(2.0 * PI * xi.y));
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) continue;
    ivec2 at = ivec2(uv * u_res);
    vec4 lamp = texelFetch(u_rsmPosition, at, 0);
    if (lamp.a < 0.5) continue;
    vec3 lampNormal = texelFetch(u_rsmNormal, at, 0).xyz;
    vec3 toLamp = lamp.xyz - p;
    float distanceSquared = dot(toLamp, toLamp);
    vec3 w = toLamp / sqrt(distanceSquared + 1e-6);
    float facing = max(dot(lampNormal, -w), 0.0) * max(dot(n, w), 0.0);
    sum += texelFetch(u_rsmFlux, at, 0).rgb * facing / max(distanceSquared, 0.05);
  }
  // The taps cover a disc of the map. Each one stands for an equal share of it.
  float disc = PI * pow(REACH * 10.0, 2.0);
  return sum * disc / (float(TAPS) * PI);
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    col = shadeDirect(h.p, h.n, h.v, h.s);
    if (u_bounce > 0.5) col += h.s.albedo * mapBounce(h.p, h.n) / PI;
  }
  if (u_view > 0.5) {
    ivec2 at = ivec2(gl_FragCoord.xy);
    vec3 flux = texelFetch(u_rsmFlux, at, 0).rgb / SUN_COL;
    vec3 facing = texelFetch(u_rsmNormal, at, 0).xyz * 0.5 + 0.5;
    fragColor = vec4(texelFetch(u_rsmPosition, at, 0).a < 0.5 ? vec3(0.0) : u_view < 1.5 ? flux : facing, 0.0);
    return;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
