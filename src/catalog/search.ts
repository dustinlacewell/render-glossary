import type { Term } from './types.ts';

/** How well a term matches a query. 0 means no match. */
export function score(term: Term, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const name = term.name.toLowerCase();
  if (name === q) return 100;
  if (name.startsWith(q)) return 80;
  if (name.includes(q)) return 60;
  if (term.aliases.some((alias) => alias.toLowerCase().includes(q))) return 50;
  if (term.summary.toLowerCase().includes(q)) return 20;
  return 0;
}

/** Terms that match the query, best first. */
export function search(terms: Term[], query: string): Term[] {
  return terms
    .map((term) => ({ term, points: score(term, query) }))
    .filter((entry) => entry.points > 0)
    .sort((a, b) => b.points - a.points || a.term.name.localeCompare(b.term.name))
    .map((entry) => entry.term);
}
