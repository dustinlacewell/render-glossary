import { expect, test } from 'vitest';
import { toRoman } from '../src/ui/roman.ts';

test('writes the plain and the subtractive numerals', () => {
  expect([1, 4, 5, 9, 14, 19, 30, 40, 49].map(toRoman)).toEqual(['I', 'IV', 'V', 'IX', 'XIV', 'XIX', 'XXX', 'XL', 'XLIX']);
});

test('writes large numbers', () => {
  expect(toRoman(1994)).toBe('MCMXCIV');
  expect(toRoman(3999)).toBe('MMMCMXCIX');
});

test('refuses numbers that have no numeral', () => {
  for (const value of [0, -1, 1.5, 4000]) expect(() => toRoman(value)).toThrow(RangeError);
});
