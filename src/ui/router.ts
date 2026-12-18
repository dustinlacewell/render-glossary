import { parseRoute, type Route } from './route.ts';

/** A plain left click on a link to a page of this site, which the app can show with no page load. */
function inAppLink(event: MouseEvent): HTMLAnchorElement | undefined {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return undefined;
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin) return undefined;
  return link;
}

/** Call `show` now and on every address change. Links inside the site change the address with no page load. */
export function onRoute(show: (route: Route) => void): void {
  const here = (): void => show(parseRoute(location.pathname));
  window.addEventListener('popstate', here);
  document.addEventListener('click', (event) => {
    const link = inAppLink(event);
    if (!link) return;
    event.preventDefault();
    if (link.href !== location.href) history.pushState(null, '', link.href);
    here();
  });
  here();
}
