import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 0.9, 0],
    distance: 7.5,
    focal: 2.2,
    yaw: 0.25,
    pitch: 0.2,
    yawRange: [-1.0, 1.0],
    pitchRange: [0.05, 0.9],
  },
  compare: { control: 'aim', off: 0 },
  averageWhile: 'average',
  controls: [
    { kind: 'choice', id: 'aim', label: 'Reflection rays are aimed', options: ['Evenly, in all directions', 'Where the surface reflects most'], value: 1 },
    { kind: 'slider', id: 'rough', label: 'Floor roughness', min: 0.08, max: 0.6, step: 0.01, value: 0.22 },
    { kind: 'toggle', id: 'average', label: 'Average frames', value: false },
  ],
  passes: [
    {
      fragment: `
#include "analytic"
#include "brdf"
#include "camera"

// A glossy black floor in a dark hall, with three glowing panels standing on it and two matte balls.
Hit intersect(vec3 ro, vec3 rd) {
  vec2 at;
  Hit h = hitFloor(ro, rd, 0.0, 0);
  h = nearer(h, hitCard(ro, rd, vec3(-2.6, 1.3, -2.2), vec3(0.9, 0.0, 0.35), vec3(0.0, 1.3, 0.0), 1, at));
  h = nearer(h, hitCard(ro, rd, vec3(0.0, 1.0, -3.0), vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0), 2, at));
  h = nearer(h, hitCard(ro, rd, vec3(2.6, 1.5, -2.2), vec3(0.9, 0.0, -0.35), vec3(0.0, 1.5, 0.0), 3, at));
  h = nearer(h, hitBall(ro, rd, vec3(-0.9, 0.4, -0.6), 0.4, 4));
  h = nearer(h, hitBall(ro, rd, vec3(1.3, 0.3, 0.2), 0.3, 4));
  return h;
}

vec3 glowOf(int id) {
  return id == 1 ? vec3(2.2, 0.5, 0.15) : id == 2 ? vec3(0.2, 1.6, 2.0) : id == 3 ? vec3(1.4, 0.25, 1.9) : vec3(0.0);
}

// What one ray sees: a panel's glow, or a little of the hall's dim light on a ball.
vec3 seen(vec3 ro, vec3 rd) {
  Hit h = intersect(ro, rd);
  if (h.t < 0.0 || h.id == 0) return vec3(0.0);
  return h.id == 4 ? vec3(0.05) : glowOf(h.id);
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  Hit h = intersect(ro, rd);
  vec3 col = vec3(0.0);
  if (h.t > 0.0 && h.id > 0) col = h.id == 4 ? vec3(0.05) : glowOf(h.id);
  if (h.t > 0.0 && h.id == 0) {
    // The floor. One reflection ray for this pixel in this frame.
    vec3 p = ro + rd * h.t;
    vec3 n = vec3(0.0, 1.0, 0.0);
    vec3 v = -rd;
    float a = u_rough * u_rough;
    vec2 xi = rand2(gl_FragCoord.xy, u_frame);
    vec3 l;
    float chance;
    if (u_aim > 0.5) {
      // Pick a facet as the surface would, and mirror the view about it. Most rays then go where
      // the reflection is strong.
      vec3 facet = basisFrom(n) * sampleGGX(xi, a);
      l = reflect(-v, facet);
      chance = distributionGGX(dot(n, facet), a) * dot(n, facet) / (4.0 * max(dot(v, facet), 1e-4));
    } else {
      // Any direction above the floor, each as likely as the next.
      l = coneToward(n, 0.0, xi);
      chance = 1.0 / (2.0 * PI);
    }
    float nl = dot(n, l);
    if (nl > 0.0) {
      vec3 facet = normalize(v + l);
      float reflects = distributionGGX(dot(n, facet), a) * visibilitySmith(max(dot(n, v), 1e-3), nl, a);
      vec3 tint = fresnelSchlick(dot(v, facet), vec3(0.9));
      // The light the ray found, times how much the floor reflects that way, over the chance of the ray.
      col = seen(p + n * 1e-3, l) * tint * reflects * nl / chance;
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
