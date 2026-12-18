import type { Category } from './types.ts';

/** Categories in sidebar order. The id is the folder name under `content/`. */
export const categories: Category[] = [
  { id: 'reflections', title: 'Reflections', cover: 'glossy-reflections' },
  { id: 'ambient-occlusion', title: 'Ambient occlusion', cover: 'hbao' },
  { id: 'shadows', title: 'Shadows', cover: 'soft-shadows' },
  { id: 'global-illumination', title: 'Global illumination', cover: 'lightmaps' },
  { id: 'ray-tracing', title: 'Ray tracing', cover: 'ray-tracing' },
  { id: 'denoising', title: 'Denoising', cover: 'denoising' },
];
