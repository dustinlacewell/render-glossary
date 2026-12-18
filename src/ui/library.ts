import type { Catalog } from '../catalog/types.ts';
import { bookCover } from './bookCover.ts';
import { el } from './dom.ts';
import { searchBox } from './searchBox.ts';
import { termCount, type Volume, volumes } from './volumes.ts';

function pediment(shelf: Volume[], catalog: Catalog): HTMLElement {
  return el(
    'header',
    { class: 'pediment' },
    el('h1', {}, 'Render Glossary'),
    el('p', {}, 'An interactive glossary of modern rendering techniques.'),
    el('p', { class: 'totals' }, `${shelf.length} volumes · ${termCount(catalog.terms.length)}`),
    searchBox(catalog),
  );
}

/** The front door: the title under a pediment with the search field, then one book per volume. */
export function library(catalog: Catalog): HTMLElement {
  const shelf = volumes(catalog);
  return el('div', { class: 'library' }, pediment(shelf, catalog), el('div', { class: 'shelf' }, ...shelf.map(bookCover)));
}
