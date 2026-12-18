import { shadowMapDemo, sunMap } from '../../demokit/shadowMap.ts';

export default shadowMapDemo({
  scene: 'scenes/yard',
  camera: {
    target: [-0.5, 0.4, -0.4],
    distance: 7.2,
    focal: 2.2,
    yaw: -0.9,
    pitch: 0.62,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'on', off: 0 },
  caption: { control: 'view', value: 1, text: 'What the sun sees. White is near to it.' },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Shadow map', value: true },
    { kind: 'slider', id: 'size', label: 'Map size in texels', min: 32, max: 512, step: 16, value: 512 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Lit', 'From the light'], value: 0 },
  ],
  lightView: sunMap('vec3(0.0)', 5, 16),
  // A point is lit if it is as near to the sun as whatever the map stored in its texel.
  // The map covers 10 metres. The allowed error grows with the texel, as it does in an engine.
  lit: `
    float texel = 10.0 / u_size;
    if (u_on > 0.5) lit = shadowHard(0, h.p + h.n * max(0.03, 0.5 * texel), max(0.05, texel), u_size);`,
  output: 'fragColor = u_view > 0.5 ? vec4(shadowMapPicture(uv), 0.0) : vec4(col, 1.0);',
});
