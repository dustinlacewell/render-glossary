export interface Category {
  id: string;
  title: string;
  /** The term whose picture stands for the whole category, on its book cover. */
  cover: string;
}

export interface Term {
  /** The file name without its extension. Unique over the whole glossary. */
  id: string;
  name: string;
  aliases: string[];
  category: string;
  /** One sentence. */
  summary: string;
  /** One line: what the technique costs at run time. */
  cost?: string;
  /** One line: the case where the technique gives a wrong picture. */
  fails?: string;
  /** Prose. Blank lines split paragraphs. `[[term-id]]` links to a term. */
  body: string;
  related: string[];
}

export interface Catalog {
  categories: Category[];
  terms: Term[];
  byId: ReadonlyMap<string, Term>;
  byCategory: ReadonlyMap<string, Term[]>;
}

/** The id of a category's cover picture. It is drawn from the cover term's demo, with no divider. */
export const coverId = (category: Category): string => `covers/${category.id}`;

/** A term's demo and still picture share this id: `<category>/<term id>`. */
export const pictureId = (term: Term): string => `${term.category}/${term.id}`;
