import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.0, 0],
    distance: 7,
    focal: 2.2,
    yaw: 0.5,
    pitch: 0.25,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.2],
  },
  compare: { control: 'cut', off: 0 },
  controls: [{ kind: 'toggle', id: 'cut', label: 'Any-hit shader', value: true }],
  passes: [
    {
      fragment: `
#include "analytic"
#include "camera"
const vec3 SUN = normalize(vec3(-0.45, 0.75, 0.5));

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

// Three flat cards stand on the ground. Each is two triangles with a picture of a sprig on it.
void cardAt(int i, out vec3 c, out vec3 u, out vec3 v) {
  float angle = 0.5 - 0.6 * float(i);
  c = vec3(-2.0 + 2.0 * float(i), 1.1, 0.4 * float(i) - 0.4);
  u = 0.85 * vec3(cos(angle), 0.0, sin(angle));
  v = vec3(0.0, 1.1, 0.0);
}

// The nearest hit on a ray. "at" gets the place on the card.
// With the any-hit shader, each time the ray meets a card the shader looks up the picture there.
// If that point is in a gap, it tells the tracer to ignore the hit, and the ray goes on.
Hit intersect(vec3 ro, vec3 rd, bool anyHit) {
  Hit h = hitFloor(ro, rd, 0.0, 0);
  for (int i = 0; i < 3; i++) {
    vec3 c;
    vec3 u;
    vec3 v;
    cardAt(i, c, u, v);
    vec2 at;
    Hit card = hitCard(ro, rd, c, u, v, 1 + i, at);
    if (card.t < 0.0 || (anyHit && leafShape(at) < 0.5)) continue;
    h = nearer(h, card);
  }
  return h;
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  bool anyHit = u_cut > 0.5;
  Hit h = intersect(ro, rd, anyHit);
  vec3 col = mix(vec3(0.5, 0.6, 0.78), vec3(0.2, 0.35, 0.7), max(rd.y, 0.0));
  if (h.t > 0.0) {
    vec3 p = ro + rd * h.t;
    vec3 n = faceRay(h, rd);
    vec3 colour = h.id == 0 ? vec3(0.62, 0.6, 0.56) : vec3(0.2, 0.5, 0.18);
    // The shadow ray runs the same any-hit shader, so the shadow has the shape of the leaves too.
    float lit = intersect(p + n * 1e-3, SUN, anyHit).t > 0.0 ? 0.0 : max(dot(n, SUN), 0.0);
    col = colour * (2.7 * lit / PI + vec3(0.13, 0.16, 0.22));
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
