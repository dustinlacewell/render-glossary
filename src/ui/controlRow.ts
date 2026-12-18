import type { Control } from '../demos/types.ts';
import { el } from './dom.ts';

type OnChange = (value: number) => void;

function toggleInput(control: Extract<Control, { kind: 'toggle' }>, value: number, onChange: OnChange): HTMLElement {
  const input = el('input', { type: 'checkbox', id: `control-${control.id}` });
  input.checked = value > 0.5;
  input.addEventListener('change', () => onChange(Number(input.checked)));
  return input;
}

function sliderInput(control: Extract<Control, { kind: 'slider' }>, value: number, onChange: OnChange): HTMLElement {
  const input = el('input', {
    type: 'range',
    id: `control-${control.id}`,
    min: String(control.min),
    max: String(control.max),
    step: String(control.step),
  });
  input.value = String(value);
  const readout = el('output', {}, String(value));
  input.addEventListener('input', () => {
    readout.textContent = input.value;
    onChange(Number(input.value));
  });
  return el('div', { class: 'slider' }, input, readout);
}

function choiceInput(control: Extract<Control, { kind: 'choice' }>, value: number, onChange: OnChange): HTMLElement {
  const select = el(
    'select',
    { id: `control-${control.id}` },
    ...control.options.map((option, index) => el('option', { value: String(index) }, option)),
  );
  select.value = String(value);
  select.addEventListener('change', () => onChange(Number(select.value)));
  return select;
}

function inputFor(control: Control, value: number, onChange: OnChange): HTMLElement {
  switch (control.kind) {
    case 'toggle':
      return toggleInput(control, value, onChange);
    case 'slider':
      return sliderInput(control, value, onChange);
    case 'choice':
      return choiceInput(control, value, onChange);
  }
}

/** One inspector row: the label above its input. */
export function controlRow(control: Control, value: number, onChange: OnChange): HTMLElement {
  return el(
    'div',
    { class: `control control-${control.kind}` },
    el('label', { for: `control-${control.id}` }, control.label),
    inputFor(control, value, onChange),
  );
}
