import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/terrace',
  defines: `
#define OWN_MISS
vec3 skyDome(vec3 rd);
// The miss shader: what a ray brings back when it meets nothing.
vec3 missLight(vec3 rd) {
  return u_miss < 0.5 ? vec3(0.0) : u_miss < 1.5 ? vec3(0.45, 0.5, 0.6) : skyDome(rd);
}`,
  camera: {
    target: [-0.4, 0.7, 0],
    distance: 6.5,
    focal: 2.2,
    yaw: -0.3,
    pitch: 0.16,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.05, 1.2],
  },
  compare: { control: 'miss', off: 0 },
  controls: [{ kind: 'choice', id: 'miss', label: 'A ray that meets nothing returns', options: ['Black', 'One colour', 'The sky'], value: 2 }],
  shade: `
    PathOptions o = PathOptions(5, true, false, true, vec3(0.0), false, 0.0);
    col = pathLight(ro, rd, o, key, u_frame);`,
});
