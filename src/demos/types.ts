/**
 * A demo is plain data: its camera, its controls and the draw passes that make its picture.
 *
 * The final pass draws light, not display colour: `fragColor = vec4(light, 1.0)`. The runner averages
 * frames and tone maps. A diagnostic view that is already a display colour sets alpha to 0.
 */

export type Control =
  | { kind: 'toggle'; id: string; label: string; value: boolean }
  | { kind: 'slider'; id: string; label: string; min: number; max: number; step: number; value: number }
  | { kind: 'choice'; id: string; label: string; options: string[]; value: number };

/** An orbit camera framed for one demo. Angles are in radians. */
export interface CameraSpec {
  target: [number, number, number];
  distance: number;
  /** 1 / tan(half the vertical field of view). */
  focal: number;
  yaw: number;
  pitch: number;
  yawRange: [number, number];
  pitchRange: [number, number];
  /** Slow automatic left-right swing, for effects that show only in motion. */
  sway?: number;
}

/** The off/on divider. Left of it, `control` holds `off`. Right of it, the control holds its own value. */
export interface CompareSpec {
  control: string;
  off: number;
}

export interface PassSpec {
  /** GLSL fragment body. It may use `#include "chunk"` lines. */
  fragment: string;
  /** Named render targets this pass writes. Leave out to draw to the screen. */
  target?: string | string[];
  /** Named targets this pass reads. Each one is bound as `sampler2D u_<name>`. */
  inputs?: string[];
  /** Build a mip pyramid of the target after the draw, by min or by max. */
  mips?: 'min' | 'max';
}

export interface DemoSpec {
  /** Leave out for a flat plot that has no camera. */
  camera?: CameraSpec;
  compare?: CompareSpec;
  controls: Control[];
  passes: PassSpec[];
  /**
   * The picture changes with time. Without this the runner averages many frames into one still
   * picture: each frame samples a different point in every pixel and a new set of random rays.
   */
  animate?: boolean;
  /**
   * The picture is one frame and stays that frame: no average, and the same random numbers each time.
   * For a demo about what one frame looks like, such as noise patterns or jagged edges.
   */
  single?: boolean;
  /** Average frames only while this control is on. For a demo that shows what one frame looks like. */
  averageWhile?: string;
  /**
   * How to read the picture: axes or colour codes. Leave out when the picture needs none.
   * A caption that explains one view names that view, and shows only while it is chosen.
   */
  caption?: string | { control: string; value: number; text: string };
}

export const controlValue = (control: Control): number =>
  control.kind === 'toggle' ? Number(control.value) : control.value;

export const targetNames = (pass: PassSpec): string[] =>
  pass.target === undefined ? [] : Array.isArray(pass.target) ? pass.target : [pass.target];
