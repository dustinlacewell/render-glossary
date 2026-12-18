import { expect, test } from 'vitest';
import { search } from '../src/catalog/search.ts';
import type { Term } from '../src/catalog/types.ts';

const term = (name: string, aliases: string[] = [], summary = ''): Term => ({
  id: name.toLowerCase(), name, aliases, summary, category: 'c', body: '', related: [],
});

const terms = [term('Planar reflections'), term('Screen-space reflections', ['SSR']), term('Fresnel', [], 'About reflections.')];

test('an empty query matches nothing', () => {
  expect(search(terms, '  ')).toEqual([]);
});

test('finds a term by alias', () => {
  expect(search(terms, 'ssr').map((t) => t.name)).toEqual(['Screen-space reflections']);
});

test('ranks a name match above a summary match', () => {
  expect(search(terms, 'reflections').map((t) => t.name)).toEqual([
    'Planar reflections',
    'Screen-space reflections',
    'Fresnel',
  ]);
});
