import type { Term } from '../catalog/types.ts';
import { el } from './dom.ts';
import { toRoman } from './roman.ts';
import { termHref, volumeHref } from './route.ts';
import type { Volume } from './volumes.ts';

function entry(term: Term, number: number, here: boolean): HTMLElement {
  const attrs: Record<string, string> = { class: here ? 'entry here' : 'entry', href: termHref(term.id) };
  if (here) attrs['aria-current'] = 'page';
  return el('li', {}, el('a', attrs, el('span', { class: 'entry-number' }, String(number)), el('span', {}, term.name)));
}

function heading(volume: Volume): HTMLElement {
  return el(
    'a',
    { class: 'contents-title', href: volumeHref(volume.category.id) },
    el('span', { class: 'contents-numeral' }, toRoman(volume.number)),
    el('span', {}, volume.category.title),
  );
}

/** Scroll the list, not the page, so the current entry sits in its middle. */
function centreCurrent(list: HTMLElement): void {
  const here = list.querySelector<HTMLElement>('.here');
  if (here) list.scrollTop = here.offsetTop - (list.clientHeight - here.offsetHeight) / 2;
}

/** The contents column of a volume: one row per term, in order. Marks the current term when there is one. */
export function contentsList(volume: Volume, current?: Term): HTMLElement {
  const rows = volume.terms.map((term, index) => entry(term, index + 1, term === current));
  const list = el('nav', { class: 'contents', 'aria-label': 'Contents' }, heading(volume), el('ol', {}, ...rows));
  if (current) requestAnimationFrame(() => centreCurrent(list));
  return list;
}
