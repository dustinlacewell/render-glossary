import { FIELD_BALLS, FIELD_PICTURE } from '../../demokit/ballField.ts';
import { treePasses, treeTargets } from '../../demokit/bvh.ts';
import type { DemoSpec } from '../types.ts';

const BALLS = `${FIELD_BALLS}
vec4 ballAt(int i) { return vec4(restPoint(i), ballSize(i)); }`;

const demo: DemoSpec = {
  camera: {
    target: [0, 0.7, 0],
    distance: 11,
    focal: 2.2,
    yaw: 0.4,
    pitch: 0.5,
    yawRange: [-3.14, 3.14],
    pitchRange: [0.15, 1.3],
  },
  compare: { control: 'tree', off: 0 },
  caption: { control: 'view', value: 0, text: 'Blue is few tests for that pixel\'s ray. Red is 64 tests or more.' },
  controls: [
    { kind: 'choice', id: 'tree', label: 'A ray is tested against', options: ['Every ball', 'A tree of boxes'], value: 1 },
    { kind: 'choice', id: 'view', label: 'View', options: ['Tests for each pixel', 'The picture'], value: 0 },
    { kind: 'slider', id: 'level', label: 'Boxes drawn at level', min: 0, max: 6, step: 1, value: 3 },
  ],
  passes: [
    ...treePasses({ balls: BALLS, sortBy: 'restPoint(i)' }),
    {
      inputs: treeTargets(),
      fragment: `#include "common"
${BALLS}
#include "camera"
#include "bvh"
${FIELD_PICTURE}
void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  Found f;
  if (u_tree > 0.5) f = walkTree(u_treeLo, u_treeHi, ro, rd);
  else f = testAll(ro, rd);
  float depth;
  vec3 col = fieldPicture(ro, rd, f, depth);
  bool counted = u_view < 0.5;
  if (counted) col = mix(tonemap(col), heat((f.boxTests + f.ballTests) / 64.0), 0.72);
  // The boxes of one level of the tree. Each holds the boxes of the level below.
  if (u_tree > 0.5) {
    float wire = levelWires(u_treeLo, u_treeHi, ro, rd, int(u_level), depth);
    col = mix(col, counted ? vec3(1.0) : vec3(2.2, 1.6, 0.3), wire);
  }
  fragColor = vec4(col, counted ? 0.0 : 1.0);
}`,
    },
  ],
};

export default demo;
