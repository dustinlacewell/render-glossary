// Takes screenshots for a look at the work.
//   node tools/shots.ts <out dir> demo <demo id>...   one sheet per demo, with every state of its controls
//   node tools/shots.ts <out dir> demo all            one sheet with the start picture of every demo
//   node tools/shots.ts <out dir> demo all/<category> the same, for one category
//   node tools/shots.ts <out dir> close <demo id>...  three shots per demo at full size, to check edges and noise
//   node tools/shots.ts <out dir> motion <demo id>... six moments of a demo that moves
//   node tools/shots.ts <out dir> page <term id>...   the real page of each term. "home" is the picture wall.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { dataUrlBytes, pageResult, type Session, withPage } from './browser.ts';

const [outDir, kind, ...names] = process.argv.slice(2);
if (!outDir || !['demo', 'close', 'motion', 'page'].includes(kind ?? '') || !names.length) {
  console.error('usage: shots.ts <out dir> demo|close|motion <demo id>... | shots.ts <out dir> page <term id | home>...');
  process.exit(2);
}

const fileName = (name: string): string => `${name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}.jpg`;

async function demoSheet(session: Session, id: string, mode: string): Promise<Buffer> {
  const path = `shots.html?demo=${encodeURIComponent(id)}${mode === 'demo' ? '' : `&${mode}=1`}`;
  return dataUrlBytes(await pageResult<string>(session, path, '__sheet'));
}

/** The real page, after its picture has had time to settle. */
async function pageShot({ page, base }: Session, termId: string): Promise<Buffer> {
  await page.goto('about:blank');
  await page.goto(`${base}#/${termId === 'home' ? '' : termId}`);
  await page.waitForTimeout(2500);
  return page.screenshot({ type: 'jpeg', quality: 85 });
}

await mkdir(outDir, { recursive: true });
await withPage(async (session) => {
  for (const name of names) {
    const bytes = kind === 'page' ? await pageShot(session, name) : await demoSheet(session, name, kind!);
    const path = join(outDir, kind === 'demo' || kind === 'page' ? fileName(name) : `${kind}-${fileName(name)}`);
    await writeFile(path, bytes);
    console.log(path);
  }
});
process.exit(0);
