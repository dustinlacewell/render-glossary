import { expect, test } from 'vitest';
import { parseTerm } from '../src/catalog/parseTerm.ts';

const raw = `---
name: Fresnel
aliases: Fresnel effect, Schlick
summary: More reflection at grazing angles.
cost: A few instructions.
fails: Metals.
related: a, b
---
First paragraph.

Second paragraph.
`;

test('reads id and category from the path', () => {
  const term = parseTerm('../../content/reflections/fresnel.md', raw);
  expect(term.id).toBe('fresnel');
  expect(term.category).toBe('reflections');
});

test('reads the frontmatter fields', () => {
  const term = parseTerm('content/reflections/fresnel.md', raw);
  expect(term.name).toBe('Fresnel');
  expect(term.aliases).toEqual(['Fresnel effect', 'Schlick']);
  expect(term.cost).toBe('A few instructions.');
  expect(term.fails).toBe('Metals.');
  expect(term.related).toEqual(['a', 'b']);
  expect(term.body).toBe('First paragraph.\n\nSecond paragraph.');
});

test('leaves out facts the file does not give', () => {
  const term = parseTerm('content/x/y.md', '---\nname: n\nsummary: s\n---\n');
  expect(term.cost).toBeUndefined();
  expect(term.fails).toBeUndefined();
});

test('rejects a file without a name', () => {
  expect(() => parseTerm('content/x/y.md', '---\nsummary: s\n---\n')).toThrow(/name/);
});
