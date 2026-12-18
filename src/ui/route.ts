/** A screen of the site, as the address names it. */
export type Route =
  | { kind: 'library' }
  | { kind: 'volume'; categoryId: string }
  | { kind: 'term'; termId: string };

const VOLUME = 'volume/';

/** The route in an address path such as `/volume/shadows` or `/shadow-mapping`. */
export function parseRoute(pathname: string): Route {
  const path = decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '');
  if (!path) return { kind: 'library' };
  if (path.startsWith(VOLUME)) return { kind: 'volume', categoryId: path.slice(VOLUME.length) };
  return { kind: 'term', termId: path };
}

export const libraryHref = '/';
export const volumeHref = (categoryId: string): string => `/${VOLUME}${encodeURIComponent(categoryId)}`;
export const termHref = (termId: string): string => `/${encodeURIComponent(termId)}`;
