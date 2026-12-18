import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/lens',
  defines: '#define GLASS_INDEX u_index',
  camera: {
    target: [-0.9, 0.3, -0.5],
    distance: 6,
    focal: 2.2,
    yaw: -0.5,
    pitch: 0.6,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'caustics', off: 0 },
  controls: [
    { kind: 'toggle', id: 'caustics', label: 'Caustics', value: true },
    { kind: 'slider', id: 'index', label: 'How much the glass bends light', min: 1.15, max: 2, step: 0.01, value: 1.5 },
  ],
  helpers: `
// Light that reaches a point of the floor by way of the glass ball.
// One ray leaves the point toward a random part of the ball. It bends going in and bends again
// coming out. If it then runs into the lamp, the lamp lights the point along that bent way.
vec3 causticLight(vec3 p, vec3 n, vec2 xi) {
  vec4 ball = lensBall();
  vec4 lamp = lensLamp();
  vec3 toward = ball.xyz - p;
  float cosEdge = sqrt(max(1.0 - ball.w * ball.w / dot(toward, toward), 0.0));
  vec3 dir = coneToward(normalize(toward), cosEdge, xi);
  float slant = dot(n, dir);
  if (slant <= 0.0) return vec3(0.0);
  Hit enter = hitBall(p + n * 1e-3, dir, ball.xyz, ball.w, LENS_GLASS);
  if (enter.t < 0.0) return vec3(0.0);
  vec3 at = p + n * 1e-3 + dir * enter.t;
  vec3 inside = refract(dir, enter.n, 1.0 / GLASS_INDEX);
  Hit leave = hitBall(at - enter.n * 1e-3, inside, ball.xyz, ball.w, LENS_GLASS);
  if (leave.t < 0.0) return vec3(0.0);
  vec3 out_ = refract(inside, -leave.n, GLASS_INDEX);
  if (dot(out_, out_) < 0.5) return vec3(0.0);
  vec3 from = at + inside * leave.t;
  if (ballHit(from, out_, lamp.xyz, lamp.w) < 0.0) return vec3(0.0);
  float kept = (1.0 - glassMirror(dot(-dir, enter.n))) * (1.0 - glassMirror(dot(out_, leave.n)));
  return LENS_GLOW * kept * slant * 2.0 * (1.0 - cosEdge);
}`,
  shade: `
    // Without caustics the ball only blocks the lamp, and its shadow is dark all over.
    PathOptions o = PathOptions(8, true, false, false, vec3(0.06), false, 0.0);
    col = pathLight(ro, rd, o, key, u_frame);
    Hit h = intersect(ro, rd);
    if (u_caustics > 0.5 && h.t > 0.0 && h.id == LENS_FLOOR) {
      vec3 p = ro + rd * h.t;
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 4; i++) sum += causticLight(p, h.n, rand2(key, u_frame, i, 4));
      col += matterOf(h.id, p).colour * sum / 4.0;
    }`,
});
