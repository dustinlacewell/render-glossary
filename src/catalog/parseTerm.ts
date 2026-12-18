import type { Term } from './types.ts';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

const list = (value: string | undefined): string[] =>
  (value ?? '').split(',').map((item) => item.trim()).filter(Boolean);

function fields(block: string): Map<string, string> {
  const entries = block.split(/\r?\n/).filter((line) => line.trim()).map((line): [string, string] => {
    const colon = line.indexOf(':');
    if (colon < 0) throw new Error(`Bad frontmatter line: "${line}"`);
    return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
  });
  return new Map(entries);
}

/** `content/<category>/<id>.md` → category and id. */
function placeOf(path: string): { category: string; id: string } {
  const match = /([^/]+)\/([^/]+)\.md$/.exec(path);
  if (!match) throw new Error(`Bad term path: "${path}"`);
  return { category: match[1]!, id: match[2]! };
}

/** Parse one term file. The path gives the id and the category. */
export function parseTerm(path: string, raw: string): Term {
  const match = FRONTMATTER.exec(raw);
  if (!match) throw new Error(`${path}: no frontmatter`);
  const meta = fields(match[1]!);
  const name = meta.get('name');
  const summary = meta.get('summary');
  if (!name || !summary) throw new Error(`${path}: needs "name" and "summary"`);
  return {
    ...placeOf(path),
    name,
    summary,
    aliases: list(meta.get('aliases')),
    cost: meta.get('cost') || undefined,
    fails: meta.get('fails') || undefined,
    related: list(meta.get('related')),
    body: match[2]!.trim(),
  };
}
