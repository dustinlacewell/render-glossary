import { CASCADE_HELPERS, CASCADE_REACH, CASCADE_VIEW } from '../../demokit/cascades.ts';
import { shadowMapDemo } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/road',
  defines: CASCADE_REACH,
  grid: [2, 2],
  camera: {
    target: [0, 0.5, -5],
    distance: 8.2,
    focal: 1.9,
    yaw: 0.22,
    pitch: 0.2,
    yawRange: [-0.6, 0.6],
    pitchRange: [0.08, 0.8],
  },
  compare: { control: 'cascades', off: 0 },
  caption: { control: 'view', value: 1, text: 'Each colour is one cascade. Red is the smallest and the sharpest.' },
  controls: [
    { kind: 'choice', id: 'cascades', label: 'Shadow maps', options: ['One map', 'Four cascades'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'Cascades'], value: 0 },
  ],
  lightView: CASCADE_VIEW,
  helpers: CASCADE_HELPERS,
  lit: `
    // One map has to cover the whole road, so it is the widest cascade used everywhere.
    int tile = u_cascades > 0.5 ? cascadeFor(h.p) : LAST_CASCADE;
    lit = cascadeShadow(tile, h.p, h.n);`,
  after: 'if (u_view > 0.5) col *= cascadeTint(tile);',
});
