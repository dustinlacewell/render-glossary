import { parseRoute, type Route } from './route.ts';

/** Call `show` now and on every address change. */
export function onRoute(show: (route: Route) => void): void {
  window.addEventListener('hashchange', () => show(parseRoute(location.hash)));
  show(parseRoute(location.hash));
}
