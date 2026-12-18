import { shadowMapDemo } from '../../demokit/shadowMap.ts';

const LAMPS = `
// The yard at night, lit by four coloured lamps on poles at its corners.
#define SUN_COL vec3(0.0)
#define SKY_ZENITH vec3(0.01, 0.012, 0.02)
#define SKY_HORIZON vec3(0.02, 0.02, 0.03)
#define SKY_GROUND vec3(0.01)
vec3 lampAt(int i) {
  return vec3(i == 0 || i == 3 ? -4.0 : 4.0, 4.5, i < 2 ? -4.0 : 4.0);
}
vec3 lampColour(int i) {
  return i == 0 ? vec3(1.0, 0.35, 0.25) : i == 1 ? vec3(0.3, 0.9, 0.4) : i == 2 ? vec3(0.3, 0.5, 1.0) : vec3(1.0, 0.85, 0.4);
}
const vec3 LAMP_AIM = vec3(0.0, 0.4, 0.0);`;

export default shadowMapDemo({
  scene: 'scenes/yard',
  defines: LAMPS,
  grid: [2, 2],
  camera: {
    target: [0, 0.6, 0.2],
    distance: 8,
    focal: 2.2,
    yaw: 0.6,
    pitch: 0.55,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  caption: { control: 'view', value: 1, text: 'One texture. Each quarter is the shadow map of one lamp.' },
  controls: [{ kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'The atlas'], value: 0 }],
  lightView: '  return lampView(lampAt(tile), normalize(LAMP_AIM - lampAt(tile)), 0.75, 14.0);',
  helpers: `
// The light of all four lamps at a point. Each lamp looks up its own quarter of the atlas.
vec3 lampLight(Primary h) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 toLamp = lampAt(i) - h.p;
    float dist = length(toLamp);
    float facing = max(dot(h.n, toLamp / dist), 0.0);
    float shadow = shadowPCF(i, h.p + h.n * 0.04, 0.08, 256.0, 1);
    sum += h.s.albedo / PI * lampColour(i) * 60.0 * facing * shadow / (dist * dist);
  }
  return sum;
}`,
  lit: '',
  after: 'col += lampLight(h);',
  output: 'fragColor = u_view > 0.5 ? vec4(shadowMapPicture(uv), 0.0) : vec4(col, 1.0);',
});
