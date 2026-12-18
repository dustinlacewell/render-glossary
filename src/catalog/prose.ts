/** One piece of a paragraph. */
export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'link'; termId: string; text?: string };

const TOKEN = /\[\[([^\]|]+)(?:\|([^\]]*))?\]\]|\*\*([^*]+)\*\*|`([^`]+)`/g;

/** Split one paragraph into text, bold, code and term links. */
export function parseInline(paragraph: string): Inline[] {
  const parts: Inline[] = [];
  let last = 0;
  for (const match of paragraph.matchAll(TOKEN)) {
    if (match.index > last) parts.push({ kind: 'text', text: paragraph.slice(last, match.index) });
    if (match[1] !== undefined) parts.push({ kind: 'link', termId: match[1].trim(), text: match[2]?.trim() });
    else if (match[3] !== undefined) parts.push({ kind: 'strong', text: match[3] });
    else parts.push({ kind: 'code', text: match[4]! });
    last = match.index + match[0].length;
  }
  if (last < paragraph.length) parts.push({ kind: 'text', text: paragraph.slice(last) });
  return parts;
}

/** Split a body into paragraphs. Line breaks inside a paragraph become spaces. */
export const paragraphs = (body: string): string[] =>
  body.split(/\r?\n\s*\r?\n/).map((p) => p.replace(/\s*\r?\n\s*/g, ' ').trim()).filter(Boolean);
