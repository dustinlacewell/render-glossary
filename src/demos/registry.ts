import type { DemoSpec } from './types.ts';

const modules = import.meta.glob<DemoSpec>('./*/*.ts', { import: 'default', eager: true });

const demoId = (path: string): string => path.replace(/^\.\//, '').replace(/\.ts$/, '');

/** Every demo by id. The id is `<category>/<file name>`. */
export const demos: Readonly<Record<string, DemoSpec>> = Object.fromEntries(
  Object.entries(modules).map(([path, spec]) => [demoId(path), spec]),
);
