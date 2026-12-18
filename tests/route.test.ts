import { expect, test } from 'vitest';
import type { Catalog, Term } from '../src/catalog/types.ts';
import { placeOf } from '../src/ui/place.ts';
import { parseRoute, termHref, volumeHref } from '../src/ui/route.ts';

test('an empty path is the library', () => {
  for (const path of ['', '/', '//']) expect(parseRoute(path)).toEqual({ kind: 'library' });
});

test('a volume lives under volume/', () => {
  expect(parseRoute('/volume/shadows')).toEqual({ kind: 'volume', categoryId: 'shadows' });
  expect(parseRoute('/volume/shadows/')).toEqual({ kind: 'volume', categoryId: 'shadows' });
});

test('any other path is a term, even one that shares a category id', () => {
  expect(parseRoute('/ray-tracing')).toEqual({ kind: 'term', termId: 'ray-tracing' });
  expect(parseRoute('/shadow-mapping')).toEqual({ kind: 'term', termId: 'shadow-mapping' });
});

test('the hrefs parse back to their route', () => {
  expect(parseRoute(volumeHref('ray-tracing'))).toEqual({ kind: 'volume', categoryId: 'ray-tracing' });
  expect(parseRoute(termHref('ray-tracing'))).toEqual({ kind: 'term', termId: 'ray-tracing' });
});

const term = (id: string, category: string): Term => ({ id, name: id, aliases: [], category, summary: '', body: '', related: [] });
const terms = [term('ray-tracing', 'ray-tracing'), term('shadow-mapping', 'shadows')];
const catalog: Catalog = {
  categories: [
    { id: 'shadows', title: 'Shadows', cover: 'shadow-mapping' },
    { id: 'ray-tracing', title: 'Ray tracing', cover: 'ray-tracing' },
  ],
  terms,
  byId: new Map(terms.map((t) => [t.id, t])),
  byCategory: new Map([['shadows', [terms[1]!]], ['ray-tracing', [terms[0]!]]]),
};

test('a volume route finds its numbered volume', () => {
  const place = placeOf(parseRoute('/volume/ray-tracing'), catalog);
  expect(place.kind === 'volume' && place.volume.number).toBe(2);
});

test('a term route finds the term and its volume', () => {
  const place = placeOf(parseRoute('/shadow-mapping'), catalog);
  expect(place.kind === 'term' && [place.term.id, place.volume.category.id]).toEqual(['shadow-mapping', 'shadows']);
});

test('an unknown term or volume is the library', () => {
  expect(placeOf(parseRoute('/volume/nothing'), catalog)).toEqual({ kind: 'library' });
  expect(placeOf(parseRoute('/nothing'), catalog)).toEqual({ kind: 'library' });
});
