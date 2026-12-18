import type { Catalog, Term } from '../catalog/types.ts';
import type { Route } from './route.ts';
import { type Volume, volumeOf } from './volumes.ts';

/** Where the reader is, resolved against the catalog. An unknown address is the library. */
export type Place =
  | { kind: 'library' }
  | { kind: 'volume'; volume: Volume }
  | { kind: 'term'; volume: Volume; term: Term };

const LIBRARY: Place = { kind: 'library' };

export function placeOf(route: Route, catalog: Catalog): Place {
  switch (route.kind) {
    case 'library':
      return LIBRARY;
    case 'volume': {
      const volume = volumeOf(catalog, route.categoryId);
      return volume ? { kind: 'volume', volume } : LIBRARY;
    }
    case 'term': {
      const term = catalog.byId.get(route.termId);
      const volume = term && volumeOf(catalog, term.category);
      return term && volume ? { kind: 'term', volume, term } : LIBRARY;
    }
  }
}
