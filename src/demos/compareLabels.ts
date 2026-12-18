import type { Control } from './types.ts';

/** The words shown on one side of the divider for a control at a value. */
export function sideLabel(control: Control, value: number): string {
  switch (control.kind) {
    case 'toggle':
      return value > 0.5 ? control.label : 'Off';
    case 'choice':
      return control.options[value] ?? '';
    case 'slider':
      return `${control.label} ${value}`;
  }
}
