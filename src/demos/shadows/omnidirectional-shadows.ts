import { shadowMapDemo } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/lampRoom',
  grid: [3, 2],
  camera: {
    target: [0, 1.0, -0.3],
    distance: 6.2,
    focal: 1.8,
    yaw: 0.3,
    pitch: 0.4,
    yawRange: [-0.7, 0.7],
    pitchRange: [0.1, 0.9],
  },
  compare: { control: 'on', off: 0 },
  caption: { control: 'view', value: 1, text: 'The six faces of the cube map: the lamp\'s view to each side, up and down.' },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Cube shadow map', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'Cube faces'], value: 0 },
  ],
  // One view for each face of a cube around the lamp. Each is 90 degrees wide, so the six cover every direction.
  lightView: `
  vec3 axis = tile == 0 ? vec3(1.0, 0.0, 0.0) : tile == 1 ? vec3(-1.0, 0.0, 0.0) : tile == 2 ? vec3(0.0, 1.0, 0.0)
            : tile == 3 ? vec3(0.0, -1.0, 0.0) : tile == 4 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 0.0, -1.0);
  return lampView(LAMP, axis, 1.0, 9.0);`,
  helpers: `
// The face that looks toward a point: the axis along which the point lies farthest from the lamp.
int faceToward(vec3 p) {
  vec3 d = p - LAMP;
  vec3 a = abs(d);
  if (a.x >= a.y && a.x >= a.z) return d.x > 0.0 ? 0 : 1;
  if (a.y >= a.z) return d.y > 0.0 ? 2 : 3;
  return d.z > 0.0 ? 4 : 5;
}

vec3 lampLight(Primary h, float shadow) {
  vec3 toLamp = LAMP - h.p;
  float dist = length(toLamp);
  return h.s.albedo / PI * vec3(1.0, 0.85, 0.6) * 14.0 * max(dot(h.n, toLamp / dist), 0.0) * shadow / (dist * dist);
}`,
  lit: `
    float shadow = 1.0;
    vec3 at = h.p + h.n * 0.04;
    if (u_on > 0.5) shadow = shadowPCF(faceToward(at), at, 0.06, 224.0, 1);`,
  after: `
    col += lampLight(h, shadow);
    // The lamp itself, drawn as a small bright ball.
    vec3 toLamp = LAMP - camPos();
    float along = dot(toLamp, -h.v);
    if (along < distance(h.p, camPos()) && length(toLamp + h.v * along) < 0.07) col = vec3(4.0, 3.4, 2.4);`,
  output: 'fragColor = u_view > 0.5 ? vec4(shadowMapPicture(uv), 0.0) : vec4(col, 1.0);',
});
