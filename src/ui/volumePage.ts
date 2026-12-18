import type { Catalog } from '../catalog/types.ts';
import { contentsList } from './contentsList.ts';
import { el } from './dom.ts';
import { toRoman } from './roman.ts';
import { volumeHref } from './route.ts';
import { tileGrid } from './tile.ts';
import { around, termCount, type Volume, volumeLabel, volumes } from './volumes.ts';

function header(volume: Volume): HTMLElement {
  return el(
    'header',
    { class: 'volume-header' },
    el('span', { class: 'volume-numeral' }, toRoman(volume.number)),
    el('h1', {}, volume.category.title),
    el('p', {}, termCount(volume.terms.length)),
  );
}

function pagerLink(target: Volume | undefined, side: 'previous' | 'next'): HTMLElement {
  if (!target) return el('span', { class: `volume-link ${side}` });
  const label = side === 'previous' ? `‹ ${volumeLabel(target)}` : `${volumeLabel(target)} ›`;
  return el('a', { class: `volume-link ${side}`, href: volumeHref(target.category.id) }, label);
}

function pager(volume: Volume, catalog: Catalog): HTMLElement {
  const { previous, next } = around(volumes(catalog), volume.number - 1);
  return el('nav', { class: 'volume-pager', 'aria-label': 'Volumes' }, pagerLink(previous, 'previous'), pagerLink(next, 'next'));
}

/** One volume: its contents on the left; its title, its pictures and the way to the next volume on the right. */
export function volumePage(volume: Volume, catalog: Catalog): HTMLElement {
  const main = el('div', { class: 'volume-main' }, header(volume), tileGrid(volume.terms), pager(volume, catalog));
  return el('div', { class: 'with-contents' }, contentsList(volume), main);
}
