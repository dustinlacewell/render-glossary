import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.0, -0.4],
    distance: 6.2,
    focal: 2.2,
    yaw: 0,
    pitch: 0.2,
    yawRange: [-1.3, 1.3],
    pitchRange: [0.06, 1.0],
  },
  compare: { control: 'cones', off: 0 },
  caption: { control: 'view', value: 1, text: 'Blue is a narrow cone at the hit. Red is a wide one.' },
  // One frame with one ray for each pixel. More rays would hide the fault.
  single: true,
  controls: [
    { kind: 'toggle', id: 'cones', label: 'Ray cones', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['The picture', 'Width of the cone where the ray lands'], value: 0 },
  ],
  passes: [
    {
      fragment: `
#include "clearday"
#include "sky"
#include "analytic"
#include "camera"
const vec3 BALL = vec3(0.0, 1.1, 0.0);
const float BALL_SIZE = 1.1;
const float TILE = 0.11;
const int FLOOR_ID = 0;
const int BALL_ID = 1;
const int WALL_ID = 2;

Hit intersect(vec3 ro, vec3 rd) {
  Hit h = hitFloor(ro, rd, 0.0, FLOOR_ID);
  h = nearer(h, hitBall(ro, rd, BALL, BALL_SIZE, BALL_ID));
  h = nearer(h, hitBox(ro, rd, vec3(0.0, 1.3, -3.2), vec3(4.5, 1.3, 0.1), WALL_ID));
  return h;
}

// The share of white tiles inside a patch of the floor. "across" is the size of the patch on each axis.
// A point-sized patch gives 0 or 1. A patch wider than the tiles gives grey, which is the right answer.
float tiles(vec2 at, vec2 across) {
  vec2 p = at / TILE;
  vec2 w = max(across / TILE, vec2(1e-4));
  vec2 i = 2.0 * (abs(fract((p - 0.5 * w) * 0.5) - 0.5) - abs(fract((p + 0.5 * w) * 0.5) - 0.5)) / w;
  return 0.5 - 0.5 * i.x * i.y;
}

vec3 floorLight(vec3 p, vec2 across) {
  float lit = ballHit(p + vec3(0.0, 1e-3, 0.0), SUN_DIR, BALL, BALL_SIZE) > 0.0 ? 0.0 : 1.0;
  vec3 albedo = mix(vec3(0.07, 0.08, 0.12), vec3(0.85), tiles(p.xz, across));
  return albedo * (SUN_COL * SUN_DIR.y / PI * lit + ambientLight(vec3(0.0, 1.0, 0.0)));
}

void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  // A ray is a thin line. A pixel is not: it covers a cone that widens with distance.
  float spread = 2.0 / (u_camFocal * u_res.y);
  float width = 0.0;
  vec3 through = vec3(1.0);
  vec3 col = vec3(0.0);
  bool mirrored = false;
  for (int bounce = 0; bounce < 4; bounce++) {
    Hit h = intersect(ro, rd);
    if (h.t < 0.0) {
      col += through * skyDome(rd);
      break;
    }
    vec3 p = ro + rd * h.t;
    width += spread * h.t;
    if (h.id == FLOOR_ID) {
      // The cone meets the floor at a slant, so its patch is longer along the ray.
      vec2 along = abs(normalize(rd.xz + 1e-5));
      vec2 across = width * (1.0 + (1.0 / max(-rd.y, 0.03) - 1.0) * along);
      // The camera's own view of the floor is always filtered, as mip maps do it. The cones are for mirrors.
      bool filtered = !mirrored || u_cones > 0.5;
      col += through * floorLight(p, filtered ? across : vec2(0.0));
      break;
    }
    // A curved mirror fans the cone out. A flat one leaves it as it was.
    float slant = max(-dot(rd, h.n), 0.05);
    if (h.id == BALL_ID) spread += 2.0 * width / (BALL_SIZE * slant);
    through *= h.id == BALL_ID ? vec3(0.92) : vec3(0.8, 0.84, 0.9);
    mirrored = true;
    ro = p + h.n * 1e-3;
    rd = reflect(rd, h.n);
  }
  if (u_view > 0.5) {
    fragColor = vec4(mix(tonemap(col), heat(saturate(log2(1.0 + width / TILE) / 4.0)), 0.75), 0.0);
    return;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
