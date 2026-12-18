import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/slab',
  camera: {
    target: [0.3, 0.4, -0.1],
    distance: 3.6,
    focal: 2.2,
    yaw: 0.6,
    pitch: 0.38,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'kind', off: 0 },
  controls: [
    { kind: 'choice', id: 'kind', label: 'Bias', options: ['Constant', 'Slope-scaled', 'Normal offset'], value: 2 },
    { kind: 'slider', id: 'amount', label: 'Amount', min: 0, max: 3, step: 0.05, value: 1 },
  ],
  lightView: sunMap('vec3(0.0)', 5),
  helpers: `
const float MAP_SIZE = 160.0;
// How wide one texel of the map is on the ground, in metres.
const float TEXEL = 10.0 / MAP_SIZE;`,
  lit: `
    float facing = max(dot(h.n, SUN_DIR), 0.05);
    float slope = sqrt(1.0 - facing * facing) / facing;
    vec3 at = h.p;
    float bias = 0.04 * u_amount;
    // Slope-scaled: a surface that the light skims needs more bias than one that faces the light.
    if (u_kind > 0.5) bias = min(TEXEL * slope * 0.6, 0.6) * u_amount;
    // Normal offset: move the test point off the surface along its normal, and keep the bias tiny.
    if (u_kind > 1.5) {
      at += h.n * TEXEL * min(slope, 4.0) * 0.7 * u_amount;
      bias = 0.005;
    }
    lit = shadowHard(0, at, bias, MAP_SIZE);`,
});
