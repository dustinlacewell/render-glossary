// Draws the picture that a link to the home page shows in a chat or on a social site:
// the title and the first row of books. Writes public/social/library.jpg.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { withPage } from './browser.ts';

const OUT = join(import.meta.dirname, '..', 'public', 'social', 'library.jpg');
/** Link previews are about 1.9 times as wide as they are tall. pageMeta.ts states the same size. */
const SIZE = { width: 1600, height: 840 };
/** One full row of books, lower on the card, so that the card has even margins. */
const CARD_STYLE = `
  .library { padding-top: 148px; }
  .shelf { grid-template-columns: repeat(6, minmax(0, 1fr)); max-width: 1480px; gap: 0 36px; margin-top: 54px; }
  .shelf > :nth-child(n + 7) { display: none; }
  .pediment .search { display: none; }
`;

const picture = await withPage(async ({ page, base }) => {
  await page.setViewportSize(SIZE);
  await page.goto(base);
  await page.addStyleTag({ content: CARD_STYLE });
  await page.waitForTimeout(2000);
  return page.screenshot({ type: 'jpeg', quality: 88 });
});

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, picture);
console.log(OUT);
process.exit(0);
