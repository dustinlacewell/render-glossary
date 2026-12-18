import { CASCADE_HELPERS, CASCADE_REACH, CASCADE_VIEW } from '../../demokit/cascades.ts';
import { shadowMapDemo } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/road',
  defines: CASCADE_REACH,
  grid: [2, 2],
  camera: {
    target: [0.3, 0.2, 0.5],
    distance: 6,
    focal: 2,
    yaw: -0.35,
    pitch: 0.55,
    yawRange: [-0.9, 0.9],
    pitchRange: [0.15, 1.1],
  },
  compare: { control: 'blend', off: 0 },
  caption: { control: 'view', value: 1, text: 'Each colour is one cascade. Red is the smallest and the sharpest.' },
  controls: [
    { kind: 'toggle', id: 'blend', label: 'Blend between cascades', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'Cascades'], value: 1 },
  ],
  lightView: CASCADE_VIEW,
  helpers: CASCADE_HELPERS,
  lit: `
    int tile = cascadeFor(h.p);
    lit = cascadeShadow(tile, h.p, h.n);
    vec3 tint = cascadeTint(tile);
    if (u_blend > 0.5 && tile < LAST_CASCADE) {
      // Near the border of a cascade, fade to the next one. The jump in sharpness becomes a slope.
      float toNext = 1.0 - smoothstep(0.0, 0.25, insideCascade(tile, h.p));
      lit = mix(lit, cascadeShadow(tile + 1, h.p, h.n), toNext);
      tint = mix(tint, cascadeTint(tile + 1), toNext);
    }`,
  after: 'if (u_view > 0.5) col *= tint;',
});
