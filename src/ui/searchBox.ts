import { search } from '../catalog/search.ts';
import type { Catalog, Term } from '../catalog/types.ts';
import { el } from './dom.ts';
import { termHref } from './route.ts';

const MAX_RESULTS = 8;

/** The search field in the top bar. Matches drop down below it as a list. */
export function searchBox(catalog: Catalog): HTMLElement {
  const input = el('input', { type: 'search', placeholder: 'Search terms', 'aria-label': 'Search terms' });
  const results = el('ul', { class: 'search-results' });
  results.hidden = true;
  let matches: Term[] = [];

  const categoryTitle = (term: Term): string =>
    catalog.categories.find((category) => category.id === term.category)?.title ?? term.category;

  const row = (term: Term): HTMLElement =>
    el('li', {}, el('a', { href: termHref(term.id) }, el('span', {}, term.name), el('span', { class: 'where' }, categoryTitle(term))));

  const close = (): void => {
    results.hidden = true;
  };

  const fill = (): void => {
    matches = search(catalog.terms, input.value).slice(0, MAX_RESULTS);
    const rows = matches.length ? matches.map(row) : [el('li', { class: 'empty' }, 'No term matches.')];
    results.replaceChildren(...rows);
    results.hidden = !input.value.trim();
  };

  input.addEventListener('input', fill);
  input.addEventListener('focus', fill);
  input.addEventListener('blur', close);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && matches[0]) location.hash = termHref(matches[0].id);
    if (event.key === 'Escape') input.blur();
  });
  // A press on a result must not blur the field before the link is followed.
  results.addEventListener('mousedown', (event) => event.preventDefault());
  window.addEventListener('hashchange', () => {
    input.value = '';
    input.blur();
    close();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement !== input) {
      event.preventDefault();
      input.focus();
    }
  });

  return el('div', { class: 'search' }, input, results);
}
