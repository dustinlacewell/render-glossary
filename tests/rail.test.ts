import { expect, test } from 'vitest';
import { railControls, visibleCaption } from '../src/demos/rail.ts';
import type { DemoSpec } from '../src/demos/types.ts';

const spec: DemoSpec = {
  compare: { control: 'on', off: 0 },
  caption: { control: 'view', value: 1, text: 'Green is a hit.' },
  controls: [
    { kind: 'toggle', id: 'on', label: 'Reflections', value: true },
    { kind: 'choice', id: 'view', label: 'View', options: ['Final', 'Hit mask'], value: 0 },
  ],
  passes: [],
};

test('leaves out a compared control that has only two states', () => {
  expect(railControls(spec).map((control) => control.id)).toEqual(['view']);
});

test('keeps a compared control that has more than two states', () => {
  const slider: DemoSpec = {
    compare: { control: 'rough', off: 0 },
    controls: [{ kind: 'slider', id: 'rough', label: 'Roughness', min: 0, max: 1, step: 0.1, value: 0.3 }],
    passes: [],
  };
  expect(railControls(slider).map((control) => control.id)).toEqual(['rough']);
});

test('shows a view caption only while that view is chosen', () => {
  expect(visibleCaption(spec, new Map([['view', 0]]))).toBeUndefined();
  expect(visibleCaption(spec, new Map([['view', 1]]))).toBe('Green is a hit.');
});

test('always shows a plain caption', () => {
  expect(visibleCaption({ ...spec, caption: 'Across: view angle.' }, new Map())).toBe('Across: view angle.');
});
