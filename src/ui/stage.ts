import type { Term } from '../catalog/types.ts';
import { sideLabel } from '../demos/compareLabels.ts';
import { railControls, visibleCaption } from '../demos/rail.ts';
import { DEMO_HEIGHT, DEMO_WIDTH } from '../demos/size.ts';
import { controlValue, type DemoSpec } from '../demos/types.ts';
import { createRunner, type Runner } from '../gl/runner.ts';
import type { ShaderLib } from '../shaderlib/assemble.ts';
import { controlRow } from './controlRow.ts';
import { el } from './dom.ts';
import { splitDivider } from './splitDivider.ts';

const ORBIT_SPEED = 0.006;

export interface Stage {
  element: HTMLElement;
  dispose(): void;
}

function titlePlate(term: Term): HTMLElement {
  return el('div', { class: 'stage-title' }, el('h1', {}, term.name), el('p', {}, term.summary));
}

function orbitOnDrag(canvas: HTMLCanvasElement, runner: Runner): void {
  canvas.classList.add('orbits');
  canvas.title = 'Drag to orbit';
  canvas.addEventListener('pointerdown', (event) => canvas.setPointerCapture(event.pointerId));
  canvas.addEventListener('pointermove', (event) => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    runner.orbit(-event.movementX * ORBIT_SPEED, event.movementY * ORBIT_SPEED);
  });
}

/** The divider and the two labels that say what each side shows. Returns a way to update the right label. */
function compareOverlay(frame: HTMLElement, spec: DemoSpec, runner: Runner): (value: number) => void {
  const control = spec.controls.find((c) => c.id === spec.compare?.control);
  if (!spec.compare || !control) return () => {};
  const off = el('span', { class: 'split-label off' }, sideLabel(control, spec.compare.off));
  const on = el('span', { class: 'split-label on' }, sideLabel(control, controlValue(control)));
  frame.append(off, on, splitDivider(frame, (position) => runner.setSplit(position)));
  return (value) => {
    on.textContent = sideLabel(control, value);
  };
}

/** The picture region of a term page. The live picture fills it; the title, divider and controls sit on top. */
export function stage(term: Term, spec: DemoSpec | undefined, lib: ShaderLib): Stage {
  const frame = el('div', { class: 'stage-frame' });
  const element = el('section', { class: 'stage' }, frame);
  if (!spec) {
    frame.append(titlePlate(term));
    return { element, dispose() {} };
  }

  const canvas = el('canvas', { width: String(DEMO_WIDTH), height: String(DEMO_HEIGHT) });
  let runner: Runner;
  try {
    runner = createRunner(canvas, spec, lib);
  } catch (error) {
    frame.append(el('pre', { class: 'stage-error' }, error instanceof Error ? error.message : String(error)), titlePlate(term));
    return { element, dispose() {} };
  }

  frame.append(canvas, titlePlate(term));
  const showCompared = compareOverlay(frame, spec, runner);
  const caption = el('p', { class: 'stage-caption' });
  const values = new Map(spec.controls.map((control) => [control.id, controlValue(control)]));

  const showCaption = (): void => {
    const text = visibleCaption(spec, values);
    caption.textContent = text ?? '';
    caption.hidden = !text;
  };

  const rows = railControls(spec).map((control) =>
    controlRow(control, controlValue(control), (value) => {
      values.set(control.id, value);
      runner.set(control.id, value);
      if (control.id === spec.compare?.control) showCompared(value);
      showCaption();
    }),
  );

  frame.classList.toggle('has-rail', rows.length > 0);
  if (rows.length) frame.append(el('div', { class: 'rail' }, ...rows));
  if (spec.camera) orbitOnDrag(canvas, runner);
  element.append(caption);
  showCaption();
  runner.start();

  return { element, dispose: () => runner.dispose() };
}
