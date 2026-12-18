import { type Catalog, pictureId, type Term } from '../catalog/types.ts';
import type { DemoSpec } from '../demos/types.ts';
import type { ShaderLib } from '../shaderlib/assemble.ts';
import { contentsList } from './contentsList.ts';
import { el } from './dom.ts';
import { factsPanel } from './facts.ts';
import type { Page } from './pages.ts';
import { proseView } from './proseView.ts';
import { stage } from './stage.ts';
import type { Volume } from './volumes.ts';

export interface TermPageDeps {
  catalog: Catalog;
  demos: Readonly<Record<string, DemoSpec>>;
  lib: ShaderLib;
}

function text(term: Term, catalog: Catalog): HTMLElement {
  const how = el('div', { class: 'how' }, el('h2', {}, 'How it works'), proseView(term.body, catalog));
  return el('div', { class: 'term-text' }, how, factsPanel(term, catalog));
}

/** The view for one term: the picture stage, then the volume contents, the text and the facts. */
export function termPage(term: Term, volume: Volume, deps: TermPageDeps): Page {
  const picture = stage(term, deps.demos[pictureId(term)], deps.lib);
  const body = el('section', { class: 'with-contents' }, contentsList(volume, term), text(term, deps.catalog));
  return { element: el('article', { class: 'term' }, picture.element, body), dispose: picture.dispose };
}
