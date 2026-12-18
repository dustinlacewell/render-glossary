import type { Control, DemoSpec } from './types.ts';

const stateCount = (control: Control): number => {
  if (control.kind === 'toggle') return 2;
  if (control.kind === 'choice') return control.options.length;
  return Infinity;
};

/**
 * The controls worth showing beside the picture.
 * A compared control with only two states is left out: the divider already shows both of them.
 */
export const railControls = (spec: DemoSpec): Control[] =>
  spec.controls.filter((control) => !(control.id === spec.compare?.control && stateCount(control) <= 2));

/** The caption to show for the current control values, or nothing. */
export function visibleCaption(spec: DemoSpec, values: ReadonlyMap<string, number>): string | undefined {
  const caption = spec.caption;
  if (!caption || typeof caption === 'string') return caption;
  return values.get(caption.control) === caption.value ? caption.text : undefined;
}
