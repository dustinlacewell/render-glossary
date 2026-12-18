// Headless page that draws one still picture of every demo, for the picture tiles, and one cover
// picture for every category.
// `tools/render-stills.ts` opens this page and reads `window.__stills`.
import { categories } from './catalog/categories.ts';
import { coverId } from './catalog/types.ts';
import { demos } from './demos/registry.ts';
import { drawDemo } from './demos/snapshot.ts';

const STILL_WIDTH = 640;
const STILL_HEIGHT = 360;

interface Still {
  id: string;
  /** JPEG as a data URL. */
  data: string;
}

const stills: Still[] = Object.keys(demos).sort().map((id) => ({
  id,
  data: drawDemo(demos[id]!, {}, STILL_WIDTH, STILL_HEIGHT).toDataURL('image/jpeg', 0.86),
}));

// A cover shows its demo switched on over the whole picture, with no divider.
const covers: Still[] = categories.map((category) => ({
  id: coverId(category),
  data: drawDemo(demos[`${category.id}/${category.cover}`]!, { split: 0 }, STILL_WIDTH, STILL_HEIGHT).toDataURL('image/jpeg', 0.9),
}));

(window as unknown as { __stills: Still[] }).__stills = [...stills, ...covers];
