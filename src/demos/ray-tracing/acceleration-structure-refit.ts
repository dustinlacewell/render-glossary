import { FIELD_BALLS, FIELD_PICTURE } from '../../demokit/ballField.ts';
import { treePasses, treeTargets } from '../../demokit/bvh.ts';
import type { DemoSpec } from '../types.ts';

const BALLS = `${FIELD_BALLS}
// Every ball drifts its own way as the slider moves.
vec4 ballAt(int i) {
  vec2 drift = hash22(vec2(float(i), 23.0)) - 0.5;
  vec3 p = restPoint(i) + u_move * vec3(8.0 * drift.x, 0.0, 7.0 * drift.y);
  return vec4(clamp(p, FIELD_MIN + 0.5, FIELD_MIN + FIELD_SIZE - 0.5), ballSize(i));
}`;

const [refitLo, refitHi] = treeTargets('Refit');
const [rebuiltLo, rebuiltHi] = treeTargets('Rebuilt');

const demo: DemoSpec = {
  camera: {
    target: [0, 0.7, 0],
    distance: 14.5,
    focal: 2.2,
    yaw: -0.3,
    pitch: 0.75,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'update', off: 0 },
  caption: { control: 'view', value: 0, text: 'Blue is few tests for that pixel\'s ray. Red is 64 tests or more.' },
  controls: [
    { kind: 'choice', id: 'update', label: 'After the balls move', options: ['Refit: same tree, new boxes', 'Rebuild: a new tree'], value: 1 },
    { kind: 'slider', id: 'move', label: 'How far the balls have moved', min: 0, max: 1, step: 0.01, value: 0.8 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Tests for each pixel', 'The picture'], value: 0 },
    { kind: 'slider', id: 'level', label: 'Boxes drawn at level', min: 0, max: 6, step: 1, value: 3 },
  ],
  passes: [
    // Refit keeps the order of the balls from before they moved. Only the boxes are worked out again.
    ...treePasses({ balls: BALLS, sortBy: 'restPoint(i)', name: 'Refit' }),
    // Rebuild sorts the balls again by where they are now.
    ...treePasses({ balls: BALLS, sortBy: 'ballAt(i).xyz', name: 'Rebuilt' }),
    {
      inputs: [refitLo, refitHi, rebuiltLo, rebuiltHi],
      fragment: `#include "common"
${BALLS}
#include "camera"
#include "bvh"
${FIELD_PICTURE}
void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  bool rebuilt = u_update > 0.5;
  Found f;
  if (rebuilt) f = walkTree(u_${rebuiltLo}, u_${rebuiltHi}, ro, rd);
  else f = walkTree(u_${refitLo}, u_${refitHi}, ro, rd);
  float depth;
  vec3 col = fieldPicture(ro, rd, f, depth);
  bool counted = u_view < 0.5;
  if (counted) col = mix(tonemap(col), heat((f.boxTests + f.ballTests) / 64.0), 0.72);
  float wire = rebuilt
    ? levelWires(u_${rebuiltLo}, u_${rebuiltHi}, ro, rd, int(u_level), depth)
    : levelWires(u_${refitLo}, u_${refitHi}, ro, rd, int(u_level), depth);
  col = mix(col, counted ? vec3(1.0) : vec3(2.2, 1.6, 0.3), wire);
  fragColor = vec4(col, counted ? 0.0 : 1.0);
}`,
    },
  ],
};

export default demo;
