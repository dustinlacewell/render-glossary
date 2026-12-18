import { coverId, pictureId } from '../catalog/types.ts';
import type { Place } from './place.ts';
import { libraryHref, termHref, volumeHref } from './route.ts';
import { termCount, volumeLabel } from './volumes.ts';

export const SITE_NAME = 'Render Glossary';
export const SITE_ORIGIN = 'https://rendering.ldlework.com';
export const SITE_TAGLINE = 'An interactive glossary of modern rendering techniques.';

/** What a page says about itself to a browser tab, a search engine and a link preview. */
export interface PageMeta {
  /** The address path, such as `/shadow-mapping`. */
  path: string;
  title: string;
  description: string;
  /** The preview picture: its path on the site, its size in pixels, and what it shows. */
  image: { path: string; width: number; height: number; alt: string };
}

const still = (id: string, alt: string): PageMeta['image'] => ({ path: `/stills/${id}.jpg`, width: 640, height: 360, alt });

/** The home preview is drawn by `tools/render-social.ts`. */
const LIBRARY_IMAGE: PageMeta['image'] = { path: '/social/library.jpg', width: 1600, height: 840, alt: 'The volumes of the Render Glossary as a row of books.' };

export function metaOf(place: Place): PageMeta {
  switch (place.kind) {
    case 'library':
      return { path: libraryHref, title: SITE_NAME, description: SITE_TAGLINE, image: LIBRARY_IMAGE };
    case 'volume': {
      const { category, terms } = place.volume;
      return {
        path: volumeHref(category.id),
        title: `${category.title} · ${SITE_NAME}`,
        description: `${volumeLabel(place.volume)}. ${termCount(terms.length)}, each with an interactive demo.`,
        image: still(coverId(category), `A rendered picture that stands for ${category.title.toLowerCase()}.`),
      };
    }
    case 'term':
      return {
        path: termHref(place.term.id),
        title: `${place.term.name} · ${SITE_NAME}`,
        description: place.term.summary,
        image: still(pictureId(place.term), `A rendered picture that shows ${place.term.name}.`),
      };
  }
}
