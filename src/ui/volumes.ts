import type { Catalog, Category, Term } from '../catalog/types.ts';
import { toRoman } from './roman.ts';

/** One category as a numbered volume of the library. */
export interface Volume {
  category: Category;
  /** 1 for the first category. */
  number: number;
  terms: Term[];
}

/** Every volume, in catalog order. */
export const volumes = (catalog: Catalog): Volume[] =>
  catalog.categories.map((category, index) => ({ category, number: index + 1, terms: catalog.byCategory.get(category.id) ?? [] }));

export const volumeOf = (catalog: Catalog, categoryId: string): Volume | undefined =>
  volumes(catalog).find((volume) => volume.category.id === categoryId);

/** The items on each side of the one at `index`. */
export const around = <T>(items: readonly T[], index: number): { previous?: T; next?: T } =>
  index < 0 ? {} : { previous: items[index - 1], next: items[index + 1] };

export const volumeLabel = (volume: Volume): string => `Volume ${toRoman(volume.number)} · ${volume.category.title}`;

export const termCount = (count: number): string => `${count} ${count === 1 ? 'term' : 'terms'}`;
