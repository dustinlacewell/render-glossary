import type { CameraSpec, Control, DemoSpec } from '../demos/types.ts';

export interface RayTracedOptions {
  scene: string;
  camera: CameraSpec;
  /** Bounce count on the left of the divider. */
  offBounces: number;
  /** Bounce count on the right of the divider. */
  bounces: number;
  /** Give a limit to let the reader change the bounce count. Leave out to fix it. */
  maxBounces?: number;
}

/** The reader either picks a bounce count, or the divider alone switches reflections off and on. */
function bounceControl(options: RayTracedOptions): { control: Control; off: number; glsl: string } {
  if (options.maxBounces === undefined) {
    return {
      control: { kind: 'toggle', id: 'traced', label: 'Ray-traced reflections', value: true },
      off: 0,
      glsl: `mix(${options.offBounces.toFixed(1)}, ${options.bounces.toFixed(1)}, u_traced)`,
    };
  }
  return {
    control: { kind: 'slider', id: 'bounces', label: 'Bounces', min: 0, max: options.maxBounces, step: 1, value: options.bounces },
    off: options.offBounces,
    glsl: 'u_bounces',
  };
}

/** A demo that follows mirror rays through a scene for a set number of bounces. */
export function rayTracedDemo(options: RayTracedOptions): DemoSpec {
  const { control, off, glsl } = bounceControl(options);
  const loopLimit = options.maxBounces ?? options.bounces;
  return {
    camera: options.camera,
    compare: { control: control.id, off },
    controls: [control],
    passes: [
      {
        fragment: `
#include "${options.scene}"
#include "view"
void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  if (h.hit) {
    col = shadeDirect(h.p, h.n, h.v, h.s);
    vec3 weight = vec3(1.0);
    vec3 p = h.p;
    vec3 n = h.n;
    vec3 v = h.v;
    Surface s = h.s;
    float bounces = ${glsl};
    bool escaped = false;
    for (int bounce = 0; bounce < ${loopLimit}; bounce++) {
      if (float(bounce) >= bounces) break;
      weight *= envBRDFApprox(specularColor(s), s.rough, max(dot(n, v), 0.0)) * reflectionFade(s.rough);
      vec3 ro = p + n * 0.02;
      vec3 rd = reflect(-v, n);
      int id;
      float t = trace(ro, rd, id);
      if (t < 0.0) {
        col += weight * sky(rd);
        escaped = true;
        break;
      }
      p = ro + rd * t;
      n = normalAt(p);
      v = -rd;
      s = surfaceOf(id, p);
      col += weight * shadeDirect(p, n, v, s);
    }
    // Out of bounces: the last surface reflects the plain sky, as a probe fallback would.
    if (!escaped) {
      weight *= envBRDFApprox(specularColor(s), s.rough, max(dot(n, v), 0.0)) * reflectionFade(s.rough);
      col += weight * sky(reflect(-v, n));
    }
  }
  fragColor = vec4(col, 1.0);
}`,
      },
    ],
  };
}
