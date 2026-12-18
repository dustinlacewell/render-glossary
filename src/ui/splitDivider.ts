import { el } from './dom.ts';

const MIN = 0.03;
const MAX = 0.97;
const KEY_STEP = 0.02;

const clamp = (position: number): number => Math.min(MAX, Math.max(MIN, position));

/** The off/on divider over a picture. Drag its handle, or use the arrow keys, to move it. */
export function splitDivider(frame: HTMLElement, onMove: (position: number) => void): HTMLElement {
  const handle = el('button', { class: 'split-handle', type: 'button', 'aria-label': 'Move the divider' }, '↔');
  const divider = el('div', { class: 'split' }, handle);
  let position = 0.5;

  const moveTo = (next: number): void => {
    position = clamp(next);
    divider.style.left = `${position * 100}%`;
    onMove(position);
  };

  handle.addEventListener('pointerdown', (event) => handle.setPointerCapture(event.pointerId));
  handle.addEventListener('pointermove', (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    const rect = frame.getBoundingClientRect();
    moveTo((event.clientX - rect.left) / rect.width);
  });
  handle.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') moveTo(position - KEY_STEP);
    if (event.key === 'ArrowRight') moveTo(position + KEY_STEP);
  });

  divider.style.left = '50%';
  return divider;
}
