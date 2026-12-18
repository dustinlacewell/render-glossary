import type { DemoSpec } from '../demos/types.ts';

/** What a demo on the exact ray tracer supplies. Every string is GLSL. */
export interface TracedOptions extends Omit<DemoSpec, 'passes'> {
  /** A scene of exact shapes, from `shaderlib/rayscenes`. */
  scene: string;
  /** Lines placed before the scene, such as a #define that sets the size of a lamp. */
  defines?: string;
  /** Functions the demo needs. They may use the path tracer. */
  helpers?: string;
  /** Statements that set `col` for the camera ray `ro`, `rd`. `key` names the pixel for random numbers. */
  shade: string;
  /** The final statement. Leave out to show `col` as light. */
  output?: string;
}

/** A demo that traces one scene of exact shapes, in one pass. */
export function tracedDemo(options: TracedOptions): DemoSpec {
  const { scene, defines, helpers, shade, output, ...spec } = options;
  return {
    ...spec,
    passes: [
      {
        fragment: `${defines ?? ''}
#include "${scene}"
#include "camera"
#include "pathtrace"
${helpers ?? ''}
void main() {
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  vec2 key = gl_FragCoord.xy;
  vec3 col = vec3(0.0);
  ${shade}
  ${output ?? 'fragColor = vec4(col, 1.0);'}
}`,
      },
    ],
  };
}
