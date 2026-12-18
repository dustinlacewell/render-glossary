import type { Catalog, Term } from '../catalog/types.ts';
import { el } from './dom.ts';
import type { Place } from './place.ts';
import { libraryHref, termHref, volumeHref } from './route.ts';
import { searchBox } from './searchBox.ts';
import { around, type Volume, volumeLabel } from './volumes.ts';

export interface Topbar {
  element: HTMLElement;
  /** Show where the reader is. */
  show(place: Place): void;
}

const crumb = (href: string, label: string): HTMLElement => el('a', { class: 'crumb', href }, label);

function crumbs(place: Place): HTMLElement[] {
  const parts = [crumb(libraryHref, 'Library')];
  if (place.kind !== 'library') parts.push(crumb(volumeHref(place.volume.category.id), volumeLabel(place.volume)));
  if (place.kind === 'term') parts.push(crumb(termHref(place.term.id), place.term.name));
  parts.at(-1)!.classList.add('here');
  return parts;
}

function pagerLink(target: Term | undefined, arrow: string, label: string): HTMLElement {
  if (!target) return el('span', { class: 'pager-link off', 'aria-hidden': 'true' }, arrow);
  return el('a', { class: 'pager-link', href: termHref(target.id), title: target.name, 'aria-label': `${label}: ${target.name}` }, arrow);
}

/** Previous and next term inside the term's volume. */
function pagerLinks(volume: Volume, term: Term): HTMLElement[] {
  const { previous, next } = around(volume.terms, volume.terms.indexOf(term));
  return [pagerLink(previous, '←', 'Previous'), pagerLink(next, '→', 'Next')];
}

/** The top region: wordmark, where you are, search, then previous and next on a term. */
export function topbar(catalog: Catalog): Topbar {
  const wordmark = el('a', { class: 'wordmark', href: libraryHref }, 'Render Glossary');
  const trail = el('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' });
  const pager = el('div', { class: 'pager' });

  const show = (place: Place): void => {
    trail.replaceChildren(...crumbs(place));
    pager.replaceChildren(...(place.kind === 'term' ? pagerLinks(place.volume, place.term) : []));
  };

  return { element: el('header', { class: 'topbar' }, wordmark, trail, searchBox(catalog), pager), show };
}
