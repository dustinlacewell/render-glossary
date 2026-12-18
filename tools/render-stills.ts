// Draws one still of every demo in a headless browser and writes them to public/stills/.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { dataUrlBytes, pageResult, withPage } from './browser.ts';

interface Still {
  id: string;
  data: string;
}

const OUT = join(import.meta.dirname, '..', 'public', 'stills');

const stills = await withPage((session) => pageResult<Still[]>(session, 'stills.html', '__stills'));

for (const still of stills) {
  const path = join(OUT, `${still.id}.jpg`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, dataUrlBytes(still.data));
}
console.log(`${stills.length} stills written to public/stills/`);
process.exit(0);
