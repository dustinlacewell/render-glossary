import { buildCatalog } from './catalog.ts';
import { categories } from './categories.ts';
import type { Catalog } from './types.ts';

const files = import.meta.glob<string>('../../content/*/*.md', { query: '?raw', import: 'default', eager: true });

/** The catalog built from every file under `content/`. */
export const loadCatalog = (): Catalog => buildCatalog(files, categories);
