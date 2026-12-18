import type { Term } from '../catalog/types.ts';
import { el } from './dom.ts';
import { termHref } from './route.ts';
import { stillUrl } from './still.ts';

/** One term as a picture tile: its still, its name and its summary. */
export function tile(term: Term): HTMLElement {
  const picture = el('img', { src: stillUrl(term), alt: '', loading: 'lazy', width: '640', height: '360' });
  return el(
    'a',
    { class: 'tile', href: termHref(term.id) },
    picture,
    el('span', { class: 'tile-name' }, term.name),
    el('span', { class: 'tile-summary' }, term.summary),
  );
}

/** A fixed grid of tiles. */
export const tileGrid = (terms: Term[]): HTMLElement => el('div', { class: 'tiles' }, ...terms.map(tile));
