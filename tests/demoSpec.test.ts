import { expect, test } from 'vitest';
import { sideLabel } from '../src/demos/compareLabels.ts';
import type { CameraSpec, DemoSpec } from '../src/demos/types.ts';
import { swayedYaw, turn } from '../src/gl/camera.ts';
import { fragmentSource } from '../src/gl/fragment.ts';

const camera: CameraSpec = {
  target: [0, 0, 0], distance: 5, focal: 2, yaw: 0, pitch: 0.2, yawRange: [-0.5, 0.5], pitchRange: [0.1, 1],
};

test('a turn stops at the camera limits', () => {
  expect(turn({ yaw: 0.4, pitch: 0.2 }, 0.3, -0.5, camera)).toEqual({ yaw: 0.5, pitch: 0.1 });
});

test('a camera without sway keeps its yaw', () => {
  expect(swayedYaw({ yaw: 0.3, pitch: 0.2 }, camera, 12)).toBe(0.3);
});

test('labels a side by what the control shows there', () => {
  expect(sideLabel({ kind: 'toggle', id: 'a', label: 'Fresnel', value: true }, 0)).toBe('Off');
  expect(sideLabel({ kind: 'toggle', id: 'a', label: 'Fresnel', value: true }, 1)).toBe('Fresnel');
  expect(sideLabel({ kind: 'choice', id: 'a', label: 'March', options: ['Every pixel', 'Hi-Z'], value: 1 }, 0)).toBe('Every pixel');
  expect(sideLabel({ kind: 'slider', id: 'a', label: 'Bounces', min: 0, max: 4, step: 1, value: 1 }, 3)).toBe('Bounces 3');
});

const spec: DemoSpec = {
  compare: { control: 'on', off: 0 },
  controls: [
    { kind: 'toggle', id: 'on', label: 'On', value: true },
    { kind: 'slider', id: 'rough', label: 'Roughness', min: 0, max: 1, step: 0.1, value: 0.5 },
  ],
  passes: [{ fragment: 'void main() {}', inputs: ['acc'], target: ['a', 'b'] }],
};

test('the compared control reads a different value on each side of the divider', () => {
  const source = fragmentSource(spec, spec.passes[0]!, {});
  expect(source).toContain('#define u_on (gl_FragCoord.x < u_split * u_res.x ? u_on_off : u_on_on)');
  expect(source).toContain('uniform float u_rough;');
  expect(source).not.toContain('uniform float u_on;');
});

test('a pass declares its inputs and one output for each target', () => {
  const source = fragmentSource(spec, spec.passes[0]!, {});
  expect(source).toContain('uniform sampler2D u_acc;');
  expect(source).toContain('layout(location=1) out vec4 fragColor1;');
});
