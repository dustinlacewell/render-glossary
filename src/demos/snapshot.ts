import { createRunner } from '../gl/runner.ts';
import { shaderLib } from '../shaderlib/lib.ts';
import { DEMO_HEIGHT, DEMO_WIDTH } from './size.ts';
import type { DemoSpec } from './types.ts';

/** A still picture stops asking for frames once its average is full. A moving one never stops. */
const MAX_FRAMES = 64;

/** The state to draw a demo in. Anything left out keeps the demo's own start value. */
export interface DemoState {
  values?: Record<string, number>;
  /** Divider position, 0..1. */
  split?: number;
  /** Camera turn from its start angles, in radians. */
  orbit?: [number, number];
  /** The demo's clock at the last frame drawn, in seconds. A still picture is drawn with the clock stopped. */
  time?: number;
}

/** Draw one demo in one state and return the picture, scaled to the given size. */
export function drawDemo(spec: DemoSpec, state: DemoState, width: number, height: number): HTMLCanvasElement {
  const source = document.createElement('canvas');
  source.width = DEMO_WIDTH;
  source.height = DEMO_HEIGHT;
  // A moving demo is drawn as a run of frames that ends at the given time. A demo that keeps
  // history from frame to frame then has real motion behind its last frame.
  const moves = !!spec.animate || !!spec.camera?.sway;
  let drawn = 0;
  const clock = (): number => (state.time ?? 0) - (moves ? (MAX_FRAMES - 1 - drawn) / 60 : 0);
  const runner = createRunner(source, spec, shaderLib, clock);
  for (const [id, value] of Object.entries(state.values ?? {})) runner.set(id, value);
  if (state.split !== undefined) runner.setSplit(state.split);
  if (state.orbit) runner.orbit(...state.orbit);
  for (; drawn < MAX_FRAMES && runner.wantsFrame(); drawn++) runner.render();

  const picture = document.createElement('canvas');
  picture.width = width;
  picture.height = height;
  picture.getContext('2d')!.drawImage(source, 0, 0, width, height);
  runner.dispose();
  return picture;
}
