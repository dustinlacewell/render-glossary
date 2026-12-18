import type { DemoSpec } from '../demos/types.ts';

/** What a bounce-light demo supplies. Every string is GLSL. */
export interface BounceOptions extends Omit<DemoSpec, 'passes'> {
  scene: string;
  /** Lines placed before the scene, such as a #define that sets how many rays a point fires. */
  defines?: string;
  /** Shader chunks the demo needs after the bounce code. */
  includes?: string[];
  /** Functions the demo needs. */
  helpers?: string;
  /** The scene has a wall or roof that the camera's own rays skip, so the reader can look in. */
  cutaway?: boolean;
  /** Statements run before the camera's ray is traced, such as moving an object. */
  before?: string;
  /** Statements that set `col` for the hit `h`. `key` names the pixel for random rays. */
  shade: string;
  /** Statements run after shading, hit or not, such as drawing probe balls. */
  after?: string;
  /** The final statement. Leave out to show `col` as light. */
  output?: string;
}

const include = (chunk: string): string => `#include "${chunk}"`;

/** The lines every pass of a bounce-light demo starts with. */
export const bouncePrelude = (options: Pick<BounceOptions, 'scene' | 'defines' | 'includes'>): string => `${options.defines ?? ''}
${include(options.scene)}
#include "view"
#include "bounce"
${(options.includes ?? []).map(include).join('\n')}`;

/** The camera's first hit. With a cutaway the camera sees through the part that light does not. */
export const primaryLines = (cutaway: boolean | undefined): string =>
  cutaway
    ? `cutaway = true;
  Primary h = primaryHit(gl_FragCoord.xy);
  cutaway = false;`
    : 'Primary h = primaryHit(gl_FragCoord.xy);';

/** A demo that lights one scene with rays that bounce, in one pass. */
export function bounceDemo(options: BounceOptions): DemoSpec {
  const { scene, defines, includes, helpers, cutaway, before, shade, after, output, ...spec } = options;
  return {
    ...spec,
    passes: [
      {
        fragment: `${bouncePrelude({ scene, defines, includes })}
${helpers ?? ''}
void main() {
  ${before ?? ''}
  ${primaryLines(cutaway)}
  vec2 key = gl_FragCoord.xy;
  vec3 col = sky(-h.v);
  if (h.hit) {
    ${shade}
  }
  ${after ?? ''}
  ${output ?? 'fragColor = vec4(col, 1.0);'}
}`,
      },
    ],
  };
}
