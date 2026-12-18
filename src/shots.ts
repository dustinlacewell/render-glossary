// Headless page that draws one demo in every state it can be put in, on one labelled sheet.
// `tools/shots.ts` opens this page as `shots.html?demo=<id>` and reads `window.__sheet`.
// `?demo=all` gives the start picture of every demo instead. `?demo=all/<category>` keeps one category.
// `&close=1` gives fewer shots at full size, for a close look at edges and noise.
// `&motion=1` gives the start state at six moments, for a demo that moves.
import { demos } from './demos/registry.ts';
import { type DemoState, drawDemo } from './demos/snapshot.ts';
import { DEMO_HEIGHT, DEMO_WIDTH } from './demos/size.ts';
import type { Control, DemoSpec } from './demos/types.ts';

const query = new URLSearchParams(location.search);
const CLOSE = query.has('close');
const SHOT_WIDTH = CLOSE ? DEMO_WIDTH : 800;
const SHOT_HEIGHT = CLOSE ? DEMO_HEIGHT : 450;
const COLUMNS = CLOSE ? 1 : 2;
/** The shots kept for a close look. */
const CLOSE_LABELS = ['right side only', 'camera turned left and up', 'camera turned right and down'];

interface Shot {
  label: string;
  spec: DemoSpec;
  state: DemoState;
}

/** The other values a control can take. A slider gives its two ends. */
function otherValues(control: Control): number[] {
  if (control.kind === 'toggle') return [Number(!control.value)];
  if (control.kind === 'slider') return [control.min, control.max].filter((value) => value !== control.value);
  return control.options.map((_, index) => index).filter((index) => index !== control.value);
}

/** Every state worth a look: the start state, each side alone, each control moved, and the camera turned. */
function shotsFor(spec: DemoSpec): Shot[] {
  const shots: Shot[] = [{ label: 'start', spec, state: {} }];
  if (spec.compare) {
    shots.push({ label: 'left side only', spec, state: { split: 1 } }, { label: 'right side only', spec, state: { split: 0 } });
  }
  for (const control of spec.controls) {
    if (control.id === spec.compare?.control && control.kind === 'toggle') continue;
    for (const value of otherValues(control)) {
      shots.push({ label: `${control.id} = ${value}`, spec, state: { values: { [control.id]: value } } });
    }
  }
  if (spec.camera) {
    shots.push({ label: 'camera turned left and up', spec, state: { orbit: [-0.35, 0.25] } });
    shots.push({ label: 'camera turned right and down', spec, state: { orbit: [0.35, -0.25] } });
  }
  return shots;
}

function sheetOf(shots: Shot[], pictures: HTMLCanvasElement[]): string {
  const sheet = document.createElement('canvas');
  sheet.width = COLUMNS * SHOT_WIDTH;
  sheet.height = Math.ceil(shots.length / COLUMNS) * SHOT_HEIGHT;
  const context = sheet.getContext('2d')!;
  context.font = '22px sans-serif';
  pictures.forEach((picture, index) => {
    const x = (index % COLUMNS) * SHOT_WIDTH;
    const y = Math.floor(index / COLUMNS) * SHOT_HEIGHT;
    context.drawImage(picture, x, y);
    context.fillStyle = '#000b';
    context.fillRect(x, y, SHOT_WIDTH, 30);
    context.fillStyle = '#fff';
    context.fillText(shots[index]!.label, x + 8, y + 22);
  });
  return sheet.toDataURL('image/jpeg', CLOSE ? 0.95 : 0.85);
}

/** The start state at six moments, to see what changes with time. */
const MOMENTS = [0, 1.3, 2.6, 3.9, 5.2, 6.5];
const overTime = (spec: DemoSpec): Shot[] =>
  MOMENTS.map((time) => ({ label: `${time} s`, spec, state: { time } }));

/** The start picture of every demo whose id starts with a prefix. */
const overview = (prefix: string): Shot[] =>
  Object.keys(demos).sort().filter((id) => id.startsWith(prefix)).map((id) => ({ label: id, spec: demos[id]!, state: {} }));

function shotsNamed(id: string): Shot[] {
  if (id === 'all') return overview('');
  if (id.startsWith('all/')) return overview(`${id.slice(4)}/`);
  const spec = demos[id];
  if (!spec) throw new Error(`No demo "${id}"`);
  if (query.has('motion')) return overTime(spec);
  const all = shotsFor(spec);
  return CLOSE ? all.filter((shot) => CLOSE_LABELS.includes(shot.label)) : all;
}

const shots = shotsNamed(query.get('demo') ?? '');
const pictures = shots.map((shot) => drawDemo(shot.spec, shot.state, SHOT_WIDTH, SHOT_HEIGHT));

(window as unknown as { __sheet: string }).__sheet = sheetOf(shots, pictures);
