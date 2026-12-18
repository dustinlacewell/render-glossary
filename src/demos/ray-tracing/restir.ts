import type { DemoSpec } from '../types.ts';

/** The scene and the lamps. Both passes use it. */
const SCENE = `
#include "analytic"
#include "camera"
const int LAMPS = 60;
const int TRIES = 8;

// Sixty small coloured lamps hang low over the floor. Each one lights only the ground near it.
vec3 lampAt(int i) {
  vec2 cell = vec2(float(i % 10), float(i / 10));
  vec2 shift = hash22(cell + 3.7);
  return vec3(-4.5 + cell.x + 0.6 * (shift.x - 0.5), 0.35 + 0.9 * shift.y, -2.5 + cell.y + 0.6 * (shift.y - 0.5));
}
vec3 lampGlow(int i) {
  float hue = hash12(vec2(float(i), 9.1));
  return 0.5 * (0.55 + 0.45 * cos(6.2832 * (hue + vec3(0.0, 0.33, 0.67))));
}

Hit intersect(vec3 ro, vec3 rd) {
  Hit h = hitFloor(ro, rd, 0.0, 0);
  h = nearer(h, hitBox(ro, rd, vec3(-1.8, 0.45, 0.3), vec3(0.45, 0.45, 0.45), 1));
  h = nearer(h, hitBox(ro, rd, vec3(1.6, 0.3, -0.6), vec3(0.9, 0.3, 0.3), 1));
  h = nearer(h, hitBall(ro, rd, vec3(0.2, 0.55, 0.7), 0.55, 1));
  return h;
}

// The light one lamp gives a point when nothing is in the way.
vec3 lampGives(int i, vec3 p, vec3 n) {
  vec3 toward = lampAt(i) - p;
  float d2 = dot(toward, toward);
  return lampGlow(i) * max(dot(n, toward * inversesqrt(d2)), 0.0) / (d2 + 0.02);
}
// How much a lamp matters to a point. It is cheap: no ray is traced.
float worth(int i, vec3 p, vec3 n) { return dot(lampGives(i, p, n), vec3(0.3, 0.6, 0.1)); }
`;

const demo: DemoSpec = {
  camera: {
    target: [0, 0.2, 0],
    distance: 8.5,
    focal: 2.3,
    yaw: 0.35,
    pitch: 0.55,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.2, 1.3],
  },
  compare: { control: 'method', off: 0 },
  // One frame, one shadow ray for each pixel. That is the budget a game has.
  single: true,
  controls: [
    {
      kind: 'choice',
      id: 'method',
      label: 'Each pixel traces a ray to',
      options: ['One lamp, by chance', 'The best of 8 tries', 'Best of 8, plus neighbours'],
      value: 2,
    },
  ],
  passes: [
    {
      // Each pixel tries 8 lamps and keeps one. A lamp that matters more is more likely to be kept.
      target: ['kept', 'keptAt'],
      fragment: `${SCENE}
void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  Hit h = intersect(ro, rd);
  fragColor = vec4(-1.0, 0.0, 0.0, 0.0);
  fragColor1 = vec4(0.0, 0.0, 0.0, -1.0);
  if (h.t < 0.0) return;
  vec3 p = ro + rd * h.t;
  int keep = -1;
  float total = 0.0;
  for (int i = 0; i < TRIES; i++) {
    vec2 xi = rand2(gl_FragCoord.xy, u_frame, i, TRIES);
    int lamp = min(int(xi.x * float(LAMPS)), LAMPS - 1);
    float w = worth(lamp, p, h.n) * float(LAMPS);
    total += w;
    if (xi.y * total < w) keep = lamp;
  }
  // The scale that makes the kept lamp stand in for all sixty.
  float scale = keep < 0 ? 0.0 : total / (float(TRIES) * worth(keep, p, h.n));
  fragColor = vec4(float(keep), scale, 0.0, 0.0);
  fragColor1 = vec4(h.n, h.t);
}`,
    },
    {
      inputs: ['kept', 'keptAt'],
      fragment: `${SCENE}
const int NEIGHBOURS = 16;

bool reaches(vec3 p, vec3 n, int lamp) {
  vec3 toward = lampAt(lamp) - p;
  float dist = length(toward);
  Hit h = intersect(p + n * 1e-3, toward / dist);
  return h.t < 0.0 || h.t > dist;
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  // The lamps themselves, so that the picture shows where they hang.
  for (int i = 0; i < LAMPS; i++) {
    float t = ballHit(ro, rd, lampAt(i), 0.045);
    Hit before = intersect(ro, rd);
    if (t > 0.0 && (before.t < 0.0 || t < before.t)) {
      fragColor = vec4(lampGlow(i) * 6.0, 1.0);
      return;
    }
  }
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec4 at = texelFetch(u_keptAt, here, 0);
  if (at.w < 0.0) {
    fragColor = vec4(vec3(0.01, 0.012, 0.02), 1.0);
    return;
  }
  vec3 p = ro + rd * at.w;
  vec3 n = at.xyz;
  vec3 albedo = vec3(0.75);
  int lamp;
  float scale;
  if (u_method < 0.5) {
    // Any lamp, all equally likely. Most of the sixty are too far away to matter.
    lamp = min(int(rand2(gl_FragCoord.xy, u_frame).x * float(LAMPS)), LAMPS - 1);
    scale = float(LAMPS);
  } else {
    vec4 own = texelFetch(u_kept, here, 0);
    lamp = int(own.x);
    scale = own.y;
    if (u_method > 1.5) {
      // Look at what some pixels close by kept. Their lamps are likely to matter here too.
      // Pick one lamp from all of them, again by how much it matters to this point.
      float total = lamp < 0 ? 0.0 : worth(lamp, p, n) * scale;
      float count = 1.0;
      for (int i = 0; i < NEIGHBOURS; i++) {
        vec2 xi = rand2(gl_FragCoord.xy + 37.0, u_frame, i, NEIGHBOURS);
        ivec2 there = here + ivec2(30.0 * sqrt(xi.x) * vec2(cos(6.2832 * xi.y), sin(6.2832 * xi.y)));
        if (any(lessThan(there, ivec2(0))) || any(greaterThanEqual(there, ivec2(u_res)))) continue;
        vec4 other = texelFetch(u_keptAt, there, 0);
        // Only a neighbour on the same kind of surface can lend its lamp.
        if (other.w < 0.0 || dot(other.xyz, n) < 0.9 || abs(other.w - at.w) > 0.1 * at.w) continue;
        vec4 theirs = texelFetch(u_kept, there, 0);
        count += 1.0;
        if (theirs.x < 0.0) continue;
        float w = worth(int(theirs.x), p, n) * theirs.y;
        total += w;
        if (rand2(gl_FragCoord.xy + 71.0, u_frame, i, NEIGHBOURS).x * total < w) lamp = int(theirs.x);
      }
      scale = lamp < 0 ? 0.0 : total / (count * max(worth(lamp, p, n), 1e-6));
    }
  }
  vec3 col = vec3(0.0);
  // The one ray this pixel can afford.
  if (lamp >= 0 && scale > 0.0 && reaches(p, n, lamp)) col = albedo / PI * lampGives(lamp, p, n) * scale;
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
