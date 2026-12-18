import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [-1.0, 0.2, 0],
    distance: 6.5,
    focal: 2.2,
    yaw: -0.9,
    pitch: 0.75,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.1, 1.3],
  },
  compare: { control: 'zones', off: 0 },
  caption: 'Blue is the umbra, where the light is fully hidden. Orange is the penumbra, where part of it shows.',
  controls: [
    { kind: 'toggle', id: 'zones', label: 'Colour the zones', value: true },
    { kind: 'slider', id: 'height', label: 'Height of the bar', min: 0.2, max: 2.5, step: 0.05, value: 1.3 },
    { kind: 'slider', id: 'light', label: 'Light size', min: 0.01, max: 0.2, step: 0.005, value: 0.1 },
  ],
  passes: [
    {
      fragment: `
#define BAR_HEIGHT u_height
#include "scenes/bar"
#include "view"
#include "shadowrays"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    // The share of the light's disc this point can see, from sixteen rays.
    const int RAYS = 16;
    float seen = 0.0;
    for (int i = 0; i < RAYS; i++) {
      seen += areaShadow(h.p, h.n, SUN_DIR, u_light, rand2(gl_FragCoord.xy, u_frame, i, RAYS));
    }
    seen /= float(RAYS);
    col = shadeLit(h.n, h.v, h.s, seen);
    if (u_zones > 0.5 && h.id == 0) {
      vec3 zone = seen < 0.02 ? vec3(0.15, 0.3, 0.9) : (seen < 0.98 ? vec3(1.0, 0.5, 0.1) : vec3(0.0));
      col = mix(col, zone * 0.6, seen < 0.98 ? 0.55 : 0.0);
    }
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
