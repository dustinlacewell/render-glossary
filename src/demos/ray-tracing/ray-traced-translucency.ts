import { tracedDemo } from '../../demokit/traced.ts';

export default tracedDemo({
  scene: 'rayscenes/glassware',
  defines: '#define GLASS_INDEX u_index',
  camera: {
    target: [0, 0.8, -0.3],
    distance: 6.2,
    focal: 2.2,
    yaw: 0.2,
    pitch: 0.15,
    yawRange: [-1.2, 1.2],
    pitchRange: [0.03, 0.9],
  },
  compare: { control: 'method', off: 0 },
  controls: [
    { kind: 'choice', id: 'method', label: 'Glass is drawn by', options: ['Blending it over the scene', 'Rays that bend'], value: 1 },
    { kind: 'slider', id: 'index', label: 'How much the glass bends light', min: 1, max: 2, step: 0.01, value: 1.5 },
  ],
  helpers: `
// What a rasteriser does: draw what is behind, then lay the colour of the glass over it.
// The view goes straight through. Nothing bends, and thick glass is no darker than thin glass.
vec3 blendedOver(vec3 ro, vec3 rd, PathOptions o, vec2 key) {
  vec3 through = vec3(1.0);
  for (int i = 0; i < 8; i++) {
    Hit h = intersect(ro, rd);
    if (h.t < 0.0) break;
    Matter m = matterOf(h.id, ro + rd * h.t);
    if (m.kind != GLASS) break;
    through *= mix(vec3(1.0), m.colour, 0.4);
    ro += rd * (h.t + 1e-3);
  }
  return through * pathLight(ro, rd, o, key, u_frame);
}`,
  shade: `
    PathOptions o = PathOptions(8, true, false, true, vec3(0.0), false, 0.0);
    if (u_method > 0.5) col = pathLight(ro, rd, o, key, u_frame);
    else col = blendedOver(ro, rd, o, key);`,
});
