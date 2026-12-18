import { parseTerm } from './parseTerm.ts';
import type { Catalog, Category, Term } from './types.ts';

const byName = (a: Term, b: Term): number => a.name.localeCompare(b.name);

function group(terms: Term[]): Map<string, Term[]> {
  const groups = new Map<string, Term[]>();
  for (const term of terms) {
    groups.set(term.category, [...(groups.get(term.category) ?? []), term]);
  }
  return groups;
}

/** Build the catalog from raw term files, keyed by path. Categories without terms are left out. */
export function buildCatalog(files: Record<string, string>, categories: Category[]): Catalog {
  const terms = Object.entries(files).map(([path, raw]) => parseTerm(path, raw)).sort(byName);
  const byId = new Map<string, Term>();
  for (const term of terms) {
    if (byId.has(term.id)) throw new Error(`Two terms have the id "${term.id}"`);
    byId.set(term.id, term);
  }
  const byCategory = group(terms);
  for (const id of byCategory.keys()) {
    if (!categories.some((category) => category.id === id)) throw new Error(`Unknown category "${id}"`);
  }
  return { categories: categories.filter((category) => byCategory.has(category.id)), terms, byId, byCategory };
}

const LINK = /\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;

/** Every broken reference in the catalog: related terms and `[[links]]` that name no term. */
export function brokenReferences(catalog: Catalog): string[] {
  return catalog.terms.flatMap((term) => {
    const linked = [...term.body.matchAll(LINK)].map((match) => match[1]!.trim());
    return [...term.related, ...linked]
      .filter((id) => !catalog.byId.has(id))
      .map((id) => `${term.id} → ${id}`);
  });
}
