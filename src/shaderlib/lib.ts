import type { ShaderLib } from './assemble.ts';

const files = import.meta.glob<string>('./**/*.glsl', { query: '?raw', import: 'default', eager: true });

const chunkName = (path: string): string => path.replace(/^\.\//, '').replace(/\.glsl$/, '');

export const shaderLib: ShaderLib = Object.fromEntries(
  Object.entries(files).map(([path, source]) => [chunkName(path), source]),
);
