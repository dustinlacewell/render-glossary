import { expect, test } from 'vitest';
import { halton, subpixelOffset } from '../src/gl/jitter.ts';

test('the Halton sequence in base 2 halves the gaps it left before', () => {
  expect([1, 2, 3, 4].map((i) => halton(i, 2))).toEqual([0.5, 0.25, 0.75, 0.125]);
});

test('the first frame samples the pixel centre', () => {
  expect(subpixelOffset(0)).toEqual([0, 0]);
});

test('every later frame stays inside its pixel', () => {
  for (let frame = 1; frame < 64; frame++) {
    const [x, y] = subpixelOffset(frame);
    expect(Math.abs(x)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(y)).toBeLessThanOrEqual(0.5);
  }
});

test('the offsets average out to the pixel centre', () => {
  const offsets = Array.from({ length: 64 }, (_, frame) => subpixelOffset(frame));
  const mean = offsets.reduce((sum, [x, y]) => [sum[0]! + x / 64, sum[1]! + y / 64], [0, 0]);
  expect(Math.abs(mean[0]!)).toBeLessThan(0.02);
  expect(Math.abs(mean[1]!)).toBeLessThan(0.02);
});
