// A Vite plugin that gives every page of the site its own HTML file.
// The app is one script, so one HTML file would be enough to run it. But a link preview and a
// search engine read only the HTML. So the build writes one copy of index.html for each volume
// and each term, with that page's own title, description and picture in its head.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { buildCatalog } from '../src/catalog/catalog.ts';
import { categories } from '../src/catalog/categories.ts';
import type { Catalog } from '../src/catalog/types.ts';
import { headTags } from '../src/ui/headTags.ts';
import { metaOf, type PageMeta, SITE_ORIGIN } from '../src/ui/pageMeta.ts';
import type { Place } from '../src/ui/place.ts';
import { volumes } from '../src/ui/volumes.ts';

const MARKER = '<!--page-head-->';
const START = '<!--page-head:start-->';
const END = '<!--page-head:end-->';

const LIBRARY: Place = { kind: 'library' };

/** The head of one page, between two marks, so that the build can swap it for another page's. */
const headBlock = (meta: PageMeta): string => `${START}\n    ${headTags(meta)}\n    ${END}`;

function readCatalog(root: string): Catalog {
  const content = join(root, 'content');
  const files: Record<string, string> = {};
  for (const category of readdirSync(content)) {
    for (const file of readdirSync(join(content, category)).filter((name) => name.endsWith('.md'))) {
      files[`content/${category}/${file}`] = readFileSync(join(content, category, file), 'utf8');
    }
  }
  return buildCatalog(files, categories);
}

/** Every page but the library, which is index.html itself. */
function otherPages(catalog: Catalog): PageMeta[] {
  const shelf = volumes(catalog);
  const volumePages = shelf.map((volume) => metaOf({ kind: 'volume', volume }));
  const termPages = shelf.flatMap((volume) => volume.terms.map((term) => metaOf({ kind: 'term', volume, term })));
  return [...volumePages, ...termPages];
}

const sitemap = (pages: PageMeta[]): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((page) => `  <url><loc>${SITE_ORIGIN}${page.path}</loc></url>`)
    .join('\n')}\n</urlset>\n`;

function write(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

export function pages(): Plugin {
  let root = '';
  let outDir = '';
  let building = false;
  return {
    name: 'render-glossary-pages',
    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
      building = config.command === 'build';
    },
    // index.html is the library. The dev server sends it for every address.
    transformIndexHtml: (html) => html.replace(MARKER, headBlock(metaOf(LIBRARY))),
    closeBundle() {
      if (!building) return;
      const library = readFileSync(join(outDir, 'index.html'), 'utf8');
      const block = new RegExp(`${START}[\\s\\S]*?${END}`);
      const others = otherPages(readCatalog(root));
      // GitHub Pages serves `shadow-mapping.html` at `/shadow-mapping`.
      for (const page of others) write(join(outDir, `${page.path.slice(1)}.html`), library.replace(block, headBlock(page)));
      // An address that names no page still loads the app, which then shows the library.
      write(join(outDir, '404.html'), library);
      write(join(outDir, 'sitemap.xml'), sitemap([metaOf(LIBRARY), ...others]));
      write(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
    },
  };
}
