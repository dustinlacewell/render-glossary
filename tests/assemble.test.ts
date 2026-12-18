import { expect, test } from 'vitest';
import { resolveIncludes } from '../src/shaderlib/assemble.ts';

const lib = { a: 'A;\n#include "b"', b: 'B;' };

test('pastes a chunk and the chunks it includes', () => {
  expect(resolveIncludes('#include "a"\nmain;', lib)).toBe('A;\nB;\nmain;');
});

test('pastes a chunk only once', () => {
  expect(resolveIncludes('#include "b"\n#include "a"', lib)).toBe('B;\nA;\n');
});

test('rejects an unknown chunk', () => {
  expect(() => resolveIncludes('#include "nope"', lib)).toThrow(/nope/);
});
