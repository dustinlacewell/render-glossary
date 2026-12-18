import { expect, test } from 'vitest';
import { paragraphs, parseInline } from '../src/catalog/prose.ts';

test('splits text, bold, code and links', () => {
  expect(parseInline('See [[ssr]] and [[probes|a probe]], **bold** and `F0`.')).toEqual([
    { kind: 'text', text: 'See ' },
    { kind: 'link', termId: 'ssr', text: undefined },
    { kind: 'text', text: ' and ' },
    { kind: 'link', termId: 'probes', text: 'a probe' },
    { kind: 'text', text: ', ' },
    { kind: 'strong', text: 'bold' },
    { kind: 'text', text: ' and ' },
    { kind: 'code', text: 'F0' },
    { kind: 'text', text: '.' },
  ]);
});

test('splits paragraphs on blank lines and joins wrapped lines', () => {
  expect(paragraphs('one\ntwo\n\nthree\n')).toEqual(['one two', 'three']);
});
