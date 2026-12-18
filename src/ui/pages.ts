import { library } from './library.ts';
import type { Place } from './place.ts';
import { type TermPageDeps, termPage } from './termPage.ts';
import { volumePage } from './volumePage.ts';

/** What fills the view. `dispose` stops any live picture. */
export interface Page {
  element: HTMLElement;
  dispose(): void;
}

const still = (element: HTMLElement): Page => ({ element, dispose() {} });

/** The page for a place. */
export function pageFor(place: Place, deps: TermPageDeps): Page {
  switch (place.kind) {
    case 'library':
      return still(library(deps.catalog));
    case 'volume':
      return still(volumePage(place.volume, deps.catalog));
    case 'term':
      return termPage(place.term, place.volume, deps);
  }
}
