import { type Inline, paragraphs, parseInline } from '../catalog/prose.ts';
import type { Catalog } from '../catalog/types.ts';
import { el } from './dom.ts';
import { termHref } from './route.ts';

function inlineNode(part: Inline, catalog: Catalog): Node | string {
  switch (part.kind) {
    case 'text':
      return part.text;
    case 'strong':
      return el('strong', {}, part.text);
    case 'code':
      return el('code', {}, part.text);
    case 'link': {
      const target = catalog.byId.get(part.termId);
      const label = part.text ?? target?.name.toLowerCase() ?? part.termId;
      return target ? el('a', { href: termHref(target.id) }, label) : label;
    }
  }
}

/** The body of a term as paragraphs. */
export function proseView(body: string, catalog: Catalog): HTMLElement {
  const blocks = paragraphs(body).map((paragraph) =>
    el('p', {}, ...parseInline(paragraph).map((part) => inlineNode(part, catalog))),
  );
  return el('div', { class: 'prose' }, ...blocks);
}
