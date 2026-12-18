import { defineConfig } from 'vite';
import { pages } from './tools/vite-pages.ts';

// The build ships the app once, and one HTML file for each page: see tools/vite-pages.ts.
// check.html, stills.html and shots.html are tool pages for the dev server.
export default defineConfig({ plugins: [pages()] });
