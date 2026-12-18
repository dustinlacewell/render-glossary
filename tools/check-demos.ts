// Opens the check page in a headless browser. Fails when a demo does not compile, draws a flat picture,
// burns a large part of the picture to white, or has a control that changes nothing.
import { pageResult, withPage } from './browser.ts';

interface Result {
  id: string;
  error?: string;
  mean?: number;
  spread?: number;
  deadControls?: string[];
  clipped?: number;
  seconds: number;
}

/** A picture with almost no spread is one flat colour, which means the shader drew nothing useful. */
const MIN_SPREAD = 2;
/** More pure white than this means a light or a glow is too strong, and its colour is lost. */
const MAX_CLIPPED = 0.03;

const problemOf = (result: Result): string | undefined => {
  if (result.error) return result.error;
  if ((result.spread ?? 0) < MIN_SPREAD) return `flat picture (mean ${result.mean?.toFixed(1)})`;
  if ((result.clipped ?? 0) > MAX_CLIPPED) return `${((result.clipped ?? 0) * 100).toFixed(1)}% of the picture is burnt to white`;
  if (result.deadControls?.length) return `controls change nothing: ${result.deadControls.join(', ')}`;
  return undefined;
};

const results = await withPage((session) => pageResult<Result[]>(session, 'check.html', '__results'));

let failed = 0;
for (const result of results) {
  const problem = problemOf(result);
  if (problem) failed++;
  const numbers = `mean ${result.mean?.toFixed(1) ?? '-'} spread ${result.spread?.toFixed(1) ?? '-'} white ${((result.clipped ?? 0) * 100).toFixed(1)}% ${result.seconds.toFixed(1)} s`;
  console.log(`${problem ? 'FAIL' : 'ok  '} ${result.id}  ${problem ?? numbers}`);
}
console.log(`${results.length - failed} of ${results.length} demos passed`);
process.exit(failed ? 1 : 0);
