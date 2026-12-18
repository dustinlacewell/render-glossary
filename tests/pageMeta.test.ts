import { expect, test } from 'vitest';
import type { Term } from '../src/catalog/types.ts';
import { headTags } from '../src/ui/headTags.ts';
import { metaOf } from '../src/ui/pageMeta.ts';
import type { Volume } from '../src/ui/volumes.ts';

const term: Term = { id: 'shadow-mapping', name: 'Shadow mapping', aliases: [], category: 'shadows', summary: 'Drawn from the light "first" & <then> tested.', body: '', related: [] };
const volume: Volume = { category: { id: 'shadows', title: 'Shadows', cover: 'shadow-mapping' }, number: 3, terms: [term] };

test('a term page is named for the term and shows its own picture', () => {
  const meta = metaOf({ kind: 'term', volume, term });
  expect(meta.path).toBe('/shadow-mapping');
  expect(meta.title).toBe('Shadow mapping · Render Glossary');
  expect(meta.image.path).toBe('/stills/shadows/shadow-mapping.jpg');
});

test('a volume page shows its cover and counts its terms', () => {
  const meta = metaOf({ kind: 'volume', volume });
  expect(meta.path).toBe('/volume/shadows');
  expect(meta.image.path).toBe('/stills/covers/shadows.jpg');
  expect(meta.description).toBe('Volume III · Shadows. 1 term, each with an interactive demo.');
});

test('the head tags carry full addresses and escape the text', () => {
  const tags = headTags(metaOf({ kind: 'term', volume, term }));
  expect(tags).toContain('<meta property="og:url" content="https://rendering.ldlework.com/shadow-mapping" />');
  expect(tags).toContain('<meta property="og:image" content="https://rendering.ldlework.com/stills/shadows/shadow-mapping.jpg" />');
  expect(tags).toContain('content="Drawn from the light &quot;first&quot; &amp; &lt;then&gt; tested."');
  expect(tags).toContain('<meta name="twitter:card" content="summary_large_image" />');
});
