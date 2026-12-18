import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/terrace',
  camera: {
    target: [0.2, 0.6, 0],
    distance: 7,
    focal: 2.2,
    yaw: 0.9,
    pitch: 0.3,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.2],
  },
  compare: { control: 'show', off: 2 },
  controls: [{ kind: 'choice', id: 'show', label: 'The shader returns', options: ['How far the ray went', 'Which way the surface faces', 'What it is made of', 'The shaded colour'], value: 3 }],
  shade: `
    // The closest-hit shader runs once, at the nearest shape on the ray. It is handed the distance,
    // the surface and the material. What it does with them is up to the program.
    Hit h = intersect(ro, rd);
    if (h.t < 0.0) {
      col = u_show > 2.5 ? missLight(rd) : vec3(0.04);
    } else if (u_show < 0.5) {
      col = vec3(exp(-0.13 * h.t));
    } else if (u_show < 1.5) {
      col = 0.5 + 0.5 * faceRay(h, rd);
    } else if (u_show < 2.5) {
      Matter m = matterOf(h.id, ro + rd * h.t);
      col = m.kind == MIRROR ? vec3(0.55) : m.colour;
    } else {
      PathOptions o = PathOptions(5, true, false, true, vec3(0.0), false, 0.0);
      col = pathLight(ro, rd, o, key, u_frame);
    }`,
  output: 'fragColor = vec4(col, u_show > 2.5 ? 1.0 : 0.0);',
});
