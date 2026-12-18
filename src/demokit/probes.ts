import type { CameraSpec, DemoSpec } from '../demos/types.ts';

/** Index into the "Reflection" choice of a probe demo. */
export const PROBE_METHOD = { uncorrected: 0, box: 1, sphere: 2, rayTraced: 3 } as const;

export interface ProbeOptions {
  camera: CameraSpec;
  /** Method on the left of the divider. */
  off: number;
  /** Method on the right of the divider. */
  on: number;
}

/** A demo of one reflection probe in the courtyard, compared against another lookup method. */
export const probeDemo = (options: ProbeOptions): DemoSpec => ({
  camera: options.camera,
  compare: { control: 'method', off: options.off },
  controls: [
    {
      kind: 'choice',
      id: 'method',
      label: 'Reflection',
      options: ['Probe, no correction', 'Probe, box-projected', 'Probe, sphere-projected', 'Ray traced'],
      value: options.on,
    },
    { kind: 'slider', id: 'px', label: 'Probe position', min: -2.5, max: 2.5, step: 0.05, value: 0 },
  ],
  passes: [
    {
      fragment: `
#include "scenes/courtyard"
#include "view"
#include "probe"
vec3 probePos() { return vec3(u_px, 1.4, 0.5); }

vec3 reflectionFor(vec3 p, vec3 r) {
  if (u_method < 0.5) return probeLookup(probePos(), r);
  if (u_method < 1.5) return probeLookup(probePos(), boxProject(p, r, probePos(), ROOM_MIN, ROOM_MAX));
  if (u_method < 2.5) return probeLookup(probePos(), sphereProject(p, r, probePos(), vec3(0.0, 1.0, 0.25), 4.8));
  return radiance(p, r);
}

// Distance along the camera ray to the probe marker, or -1.
float probeMarker(vec3 ro, vec3 rd) {
  vec3 o = ro - probePos();
  float b = dot(o, rd);
  float disc = b * b - dot(o, o) + 0.12 * 0.12;
  return disc < 0.0 ? -1.0 : -b - sqrt(disc);
}

void main() {
  Primary h = primaryHit(gl_FragCoord.xy);
  vec3 col = sky(-h.v);
  float sceneDist = h.hit ? distance(h.p, camPos()) : 1e6;
  if (h.hit) {
    vec3 weight = envBRDFApprox(specularColor(h.s), h.s.rough, max(dot(h.n, h.v), 0.0)) * reflectionFade(h.s.rough);
    col = shadeDirect(h.p, h.n, h.v, h.s) + weight * reflectionFor(h.p + h.n * 0.02, reflect(-h.v, h.n));
  }
  float marker = probeMarker(camPos(), -h.v);
  if (marker > 0.0 && marker < sceneDist) {
    vec3 n = normalize(camPos() - h.v * marker - probePos());
    col = vec3(1.0, 0.85, 0.2) * (0.35 + 0.65 * max(dot(n, SUN_DIR), 0.0));
  }
  fragColor = vec4(col, 1.0);
}`,
    },
  ],
});
