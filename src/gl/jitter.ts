/** The Halton sequence: points that fill 0..1 evenly, however many you take. */
export function halton(index: number, base: number): number {
  let result = 0;
  let fraction = 1 / base;
  for (let i = index; i > 0; i = Math.floor(i / base)) {
    result += fraction * (i % base);
    fraction /= base;
  }
  return result;
}

/**
 * Where inside its pixel a frame samples, as an offset from the centre in -0.5..0.5.
 * Frame 0 is the centre, so a single frame looks the same as before.
 */
export const subpixelOffset = (frame: number): [number, number] =>
  frame === 0 ? [0, 0] : [halton(frame, 2) - 0.5, halton(frame, 3) - 0.5];
