import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/terrace',
  camera: {
    target: [0.3, 0.6, 0.6],
    distance: 5.2,
    focal: 2.0,
    yaw: 0.15,
    pitch: 0.2,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.2],
  },
  compare: { control: 'lens', off: 0 },
  controls: [{ kind: 'choice', id: 'lens', label: 'The shader makes rays for', options: ['A pinhole', 'A fisheye', 'A flat view with no perspective', 'A lens that blurs'], value: 3 }],
  helpers: `
// The ray generation shader: it turns a pixel into a ray. The camera is whatever this code says it is.
void makeRay(vec2 pixel, vec2 xi, out vec3 ro, out vec3 rd) {
  mat3 basis = camBasis();
  vec2 p = (2.0 * (pixel + u_jitter) - u_res) / u_res.y;
  ro = camPos();
  rd = camRay(pixel);
  if (u_lens > 2.5) {
    // A lens: rays start all over a disc and meet again at the focus distance. The rest is blurred.
    vec3 focus = ro + rd * u_camDist / dot(rd, basis[2]);
    float turn = 2.0 * PI * xi.y;
    ro += basis * (0.16 * sqrt(xi.x) * vec3(cos(turn), sin(turn), 0.0));
    rd = normalize(focus - ro);
  } else if (u_lens > 1.5) {
    // Every ray points the same way. Each starts from a different place.
    ro += basis * vec3(2.4 * p, -20.0);
    rd = basis[2];
  } else if (u_lens > 0.5) {
    // The angle from the centre grows with the distance from the centre of the picture.
    float angle = 1.25 * length(p);
    rd = basis * vec3(sin(angle) * normalize(p + 1e-6), cos(angle));
  }
}`,
  shade: `
    makeRay(gl_FragCoord.xy, rand2(key + 3.3, u_frame), ro, rd);
    PathOptions o = PathOptions(5, true, false, true, vec3(0.0), false, 0.0);
    col = pathLight(ro, rd, o, key, u_frame);`,
});
