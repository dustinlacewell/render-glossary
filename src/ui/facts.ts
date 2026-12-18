import type { Catalog, Term } from '../catalog/types.ts';
import { el } from './dom.ts';
import { termHref } from './route.ts';

function fact(label: string, value: HTMLElement | string): HTMLElement {
  return el('div', { class: 'fact' }, el('dt', {}, label), el('dd', {}, value));
}

function seeAlso(term: Term, catalog: Catalog): HTMLElement | undefined {
  const related = term.related.map((id) => catalog.byId.get(id)).filter((t): t is Term => !!t);
  if (!related.length) return undefined;
  const rows = related.map((other) => el('li', {}, el('a', { href: termHref(other.id) }, other.name)));
  return el('ul', {}, ...rows);
}

/** The fixed facts beside the text: other names, cost, failure case, related terms. */
export function factsPanel(term: Term, catalog: Catalog): HTMLElement {
  const related = seeAlso(term, catalog);
  const rows = [
    term.aliases.length ? fact('Also called', term.aliases.join(', ')) : undefined,
    term.cost ? fact('Cost', term.cost) : undefined,
    term.fails ? fact('Fails when', term.fails) : undefined,
    related ? fact('See also', related) : undefined,
  ];
  return el('dl', { class: 'facts' }, ...rows.filter((row): row is HTMLElement => !!row));
}
