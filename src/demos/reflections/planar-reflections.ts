import type { DemoSpec } from '../types.ts';

const demo: DemoSpec = {
  camera: {
    target: [0, 1.1, -2.4],
    distance: 5.6,
    focal: 2.1,
    yaw: 0.5,
    pitch: 0.14,
    yawRange: [-0.9, 0.9],
    pitchRange: [0.03, 0.6],
  },
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Planar reflection', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Final', 'Mirrored camera'], value: 0 },
  ],
  passes: [
    {
      // The scene again, from a camera flipped to the far side of the mirror. The wall is left out.
      target: 'mirror',
      fragment: `
#define NO_MIRROR_WALL
#include "scenes/studio"
#include "camera"
void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  ro.z = 2.0 * MIRROR_Z - ro.z;
  rd.z = -rd.z;
  fragColor = vec4(radiance(ro, rd), 1.0);
}`,
    },
    {
      inputs: ['mirror'],
      fragment: `
#include "scenes/studio"
#include "view"
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  if (u_view > 0.5) {
    fragColor = vec4(texture(u_mirror, uv).rgb, 1.0);
    return;
  }
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    col = shadeDirect(h.p, h.n, h.v, h.s);
    // The mirror reads the flipped picture at its own screen position.
    if (isMirror(h.id, h.p) && u_on > 0.5) col = vec3(0.9, 0.93, 0.92) * texture(u_mirror, uv).rgb;
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
};

export default demo;
