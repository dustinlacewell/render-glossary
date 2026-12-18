// Shared by the tools: serves the site with Vite and opens one headless browser page on it.
import { chromium, type Page } from 'playwright-core';
import { createServer } from 'vite';

export interface Session {
  page: Page;
  /** The address of the served site, with a trailing slash. */
  base: string;
}

/** Run `work` with a headless page on the dev server, then shut both down. */
export async function withPage<T>(work: (session: Session) => Promise<T>): Promise<T> {
  const server = await createServer({ logLevel: 'error', server: { port: 5199, strictPort: false } });
  await server.listen();
  const browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
    page.on('pageerror', (error) => console.error(`page error: ${error.message}`));
    return await work({ page, base: server.resolvedUrls!.local[0]! });
  } finally {
    await browser.close();
    await server.close();
  }
}

/** Open a tool page and wait for the value it leaves on `window`. Fails at once if the page throws. */
export async function pageResult<T>({ page, base }: Session, path: string, global: string): Promise<T> {
  const crashed = new Promise<never>((_, reject) => page.once('pageerror', reject));
  // A tool page does all its work as it loads, which can take minutes. Do not wait for the load to end here.
  await page.goto(`${base}${path}`, { waitUntil: 'commit' });
  await Promise.race([page.waitForFunction(`window.${global}`, undefined, { timeout: 1_500_000 }), crashed]);
  return (await page.evaluate(`window.${global}`)) as T;
}

export const dataUrlBytes = (dataUrl: string): Buffer =>
  Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
