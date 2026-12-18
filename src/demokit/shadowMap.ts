import type { DemoSpec, PassSpec } from '../demos/types.ts';

/** What a shadow-map demo supplies. Every string is GLSL. */
export interface ShadowMapOptions extends Omit<DemoSpec, 'passes'> {
  scene: string;
  /** Lines placed before the scene, such as a #define that moves the sun. */
  defines?: string;
  /** How many light views the shadow texture holds, across and down. */
  grid?: [number, number];
  /** The body of `LightView lightView(int tile)`. */
  lightView: string;
  /** Functions the demo needs, placed after the shadow map lookups. */
  helpers?: string;
  /** Statements that set `lit` for the hit `h`. They may also change `col` after shading through `after`. */
  lit: string;
  /** Statements run after `col` is shaded, such as a tint. */
  after?: string;
  /** The final statement. Leave out to show `col` as light. */
  output?: string;
  /** Statements run before the scene is traced, such as moving an object. */
  before?: string;
}

/** The lines every pass of a shadow-map demo starts with: the scene, the camera, and the atlas layout. */
export const shadowPrelude = (options: ShadowMapOptions): string => {
  const [cols, rows] = options.grid ?? [1, 1];
  return `${options.defines ?? ''}
#include "${options.scene}"
#include "camera"
#define SHADOW_COLS ${cols}
#define SHADOW_ROWS ${rows}`;
};

export const lightViewFunction = (options: ShadowMapOptions): string => `
LightView lightView(int tile) {
${options.lightView}
}`;

/** Draws the scene's depth from the light into the shadow texture. */
export const shadowPass = (options: ShadowMapOptions): PassSpec => ({
  target: 'shadow',
  fragment: `${shadowPrelude(options)}
#include "lightview"
${lightViewFunction(options)}
void main() {
  ${options.before ?? ''}
  fragColor = vec4(shadowAtlasTexel(gl_FragCoord.xy / u_res));
}`,
});

const mainPass = (options: ShadowMapOptions): PassSpec => ({
  inputs: ['shadow'],
  fragment: `${shadowPrelude(options)}
#include "view"
#include "shadowmap"
#include "shadowrays"
${lightViewFunction(options)}
${options.helpers ?? ''}
void main() {
  ${options.before ?? ''}
  Primary h = primaryHit(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 col = sky(-h.v);
  float lit = 1.0;
  if (h.hit) {
    ${options.lit}
    col = shadeLit(h.n, h.v, h.s, lit);
    ${options.after ?? ''}
  }
  ${options.output ?? 'fragColor = vec4(col, 1.0);'}
}`,
});

/** A demo that draws a shadow map from the light and then lights the scene with it. */
export function shadowMapDemo(options: ShadowMapOptions): DemoSpec {
  return {
    camera: options.camera,
    compare: options.compare,
    controls: options.controls,
    animate: options.animate,
    averageWhile: options.averageWhile,
    caption: options.caption,
    passes: [shadowPass(options), mainPass(options)],
  };
}

/** A light view body for one sun map over a square of ground. */
export const sunMap = (focus: string, halfSize: number, range = 30): string =>
  `  return sunView(${focus}, ${halfSize.toFixed(1)}, ${range.toFixed(1)});`;
