import type { Control } from '../demos/types.ts';

/** The view control every occlusion demo offers: the lit scene, or the occlusion value alone on white. */
export const occlusionView = (start: 0 | 1 = 0): Control => ({
  kind: 'choice',
  id: 'view',
  label: 'View',
  options: ['Lit', 'Occlusion only'],
  value: start,
});

/** GLSL for the end of a pass: show `col` as light, or `openness` alone as a grey. */
export const OCCLUSION_OUTPUT = 'fragColor = u_view > 0.5 ? vec4(vec3(openness), 0.0) : vec4(col, 1.0);';
