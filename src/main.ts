import './ui/styles/theme.css';
import './ui/styles/topbar.css';
import './ui/styles/search.css';
import './ui/styles/library.css';
import './ui/styles/volume.css';
import './ui/styles/term.css';
import { loadCatalog } from './catalog/load.ts';
import { demos } from './demos/registry.ts';
import { shaderLib } from './shaderlib/lib.ts';
import { el } from './ui/dom.ts';
import { metaOf } from './ui/pageMeta.ts';
import { type Page, pageFor } from './ui/pages.ts';
import { placeOf } from './ui/place.ts';
import { onRoute } from './ui/router.ts';
import { topbar } from './ui/topbar.ts';

const catalog = loadCatalog();
const deps = { catalog, demos, lib: shaderLib };
const bar = topbar(catalog);
const view = el('main', { class: 'view' });
const app = document.querySelector<HTMLElement>('#app')!;
app.append(bar.element, view);

let page: Page | undefined;

onRoute((route) => {
  const place = placeOf(route, catalog);
  page?.dispose();
  page = pageFor(place, deps);
  view.replaceChildren(page.element);
  view.scrollTop = 0;
  bar.show(place);
  document.title = metaOf(place).title;
  // The Library is the front door. It has its own title and search, so it shows no top bar.
  app.classList.toggle('front', place.kind === 'library');
});
