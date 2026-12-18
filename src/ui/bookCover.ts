import { el } from './dom.ts';
import { toRoman } from './roman.ts';
import { volumeHref } from './route.ts';
import { coverUrl } from './still.ts';
import { termCount, type Volume } from './volumes.ts';

/** Cloth colours for the covers, from Greek pottery and paint. They repeat along the shelf. */
const CLOTHS = ['#1b4a75', '#8f3f24', '#4d5a2c', '#5e2233', '#7a5a16', '#26303a'];

export const clothOf = (volumeNumber: number): string => CLOTHS[(volumeNumber - 1) % CLOTHS.length]!;

/** The picture set into the cover. */
const plate = (volume: Volume): HTMLElement =>
  el('img', { class: 'book-plate', src: coverUrl(volume.category), alt: '', loading: 'lazy', width: '320', height: '180' });

/** One volume as a bound book, seen from the front. The whole cover links to the volume. */
export function bookCover(volume: Volume): HTMLElement {
  const cover = el(
    'a',
    { class: 'book', href: volumeHref(volume.category.id) },
    el('span', { class: 'book-spine', 'aria-hidden': 'true' }),
    el(
      'span',
      { class: 'book-face' },
      el('span', { class: 'book-numeral' }, toRoman(volume.number)),
      plate(volume),
      el('span', { class: 'book-title' }, volume.category.title),
      el('span', { class: 'book-count' }, termCount(volume.terms.length)),
    ),
  );
  cover.style.setProperty('--cloth', clothOf(volume.number));
  return cover;
}
