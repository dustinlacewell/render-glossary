import { type Category, coverId, pictureId, type Term } from '../catalog/types.ts';

/** The address of a term's still picture. */
export const stillUrl = (term: Term): string => `${import.meta.env.BASE_URL}stills/${pictureId(term)}.jpg`;

/** The address of a category's cover picture. */
export const coverUrl = (category: Category): string => `${import.meta.env.BASE_URL}stills/${coverId(category)}.jpg`;
