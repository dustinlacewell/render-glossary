import type { PassSpec } from '../demos/types.ts';

/** The scene a denoising demo looks at: a scene of exact shapes, and lines to place before it. */
export interface Sight {
  scene: string;
  defines?: string;
}

/** What the sight pass writes about the surface in each pixel. The chunk "guides" reads them. */
export const GUIDES = ['guideTint', 'guideFace', 'guideWas'];

/** How the sight pass is drawn. */
export interface SightOptions {
  /** Random paths for each pixel. One when left out. */
  rays?: number;
  /**
   * Write only the light, to the target of this name, and leave the guides alone. For a second
   * look at the same scene with more rays, as a reference.
   */
  lightOnly?: string;
}

/**
 * The first pass of every denoising demo: one random path for each pixel, and the exact facts of
 * the surface in that pixel. It writes the guides and `noisy` (rgb: light with the surface's own
 * colour left out. a: how far the first bounce went).
 */
export function sightPass({ scene, defines }: Sight, { rays = 1, lightOnly }: SightOptions = {}): PassSpec {
  const guides = `
  // Where this point was on the screen one frame ago: its own move, then the camera's.
  vec3 before = p;
#ifdef SCENE_MOVES
  before -= movedSince(h.id, u_prevTime, u_time);
#endif
  vec3 was = camProjectBefore(before);
  fragColor = vec4(m.kind == MATTE ? m.colour : vec3(1.0), dot(p - ro, camBasis()[2]));
  fragColor1 = vec4(n, float(h.id));
  fragColor2 = vec4(was.xy * u_res, was.z, 0.0);
  fragColor3 = light;`;
  const noSurface = `
  fragColor = vec4(0.0, 0.0, 0.0, -1.0);
  fragColor1 = vec4(0.0);
  fragColor2 = vec4(gl_FragCoord.xy, -1.0, 0.0);
  fragColor3 = vec4(0.0);`;
  return {
    target: lightOnly ?? [...GUIDES, 'noisy'],
    fragment: `${defines ?? ''}
#include "${scene}"
#include "camera"
#include "pathtrace"
#include "noisylight"
void main() {
  ${lightOnly ? 'fragColor = vec4(0.0);' : noSurface}
#ifdef SCENE_MOVES
  sceneTime = u_time;
#endif
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  Hit h = intersect(ro, rd);
  if (h.t < 0.0) return;
  vec3 p = ro + rd * h.t;
  vec3 n = faceRay(h, rd);
  Matter m = matterOf(h.id, p);
  vec4 light = vec4(0.0);
  for (int i = 0; i < ${rays}; i++) {
    float reach;
    vec3 one = noisyLight(p, n, rd, m, gl_FragCoord.xy + 7.0 * float(i + ${lightOnly ? 3 : 0}), u_frame, reach);
    light += vec4(one, reach) / float(${rays});
  }
  ${lightOnly ? 'fragColor = light;' : guides}
}`,
  };
}

/**
 * The light with the surface's own colour multiplied in: what the eye sees, still noisy.
 * It writes `colour`. A demo uses it to show what goes wrong when that colour is not kept apart.
 */
export function colourPass(): PassSpec {
  return {
    target: 'colour',
    inputs: [...GUIDES, 'noisy'],
    fragment: `
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec4 light = texelFetch(u_noisy, here, 0);
  fragColor = vec4(light.rgb * texelFetch(u_guideTint, here, 0).rgb, light.a);
}`,
  };
}

/** How one history is blended. Every string is GLSL. */
export interface Blend {
  /** The history's name. Its blended light is the target of this name: rgb light, a frames in the blend. */
  name: string;
  /** The target with this frame's light. `noisy` when left out. */
  input?: string;
  /** The least share the new frame gets, 0..1. A small share is a long memory. */
  share: string;
  /** Look for the history where the surface was a frame ago. False reads the same pixel. */
  follow?: string;
  /** Use history only from pixels that held the same surface. */
  checked?: string;
  /** Statements that may change `old` (vec3), `fresh` (vec4), `share` and `age` before the blend. */
  adjust?: string;
  /** Targets that `adjust` reads. */
  inputs?: string[];
  /** Functions for `adjust`. */
  helpers?: string;
}

/** The three images of a history, and the copies kept for the next frame. */
const historyTargets = (name: string): string[] => [name, `${name}Stats`, `${name}Face`];
const pastTargets = (name: string): string[] => [`${name}Past`, `${name}PastStats`, `${name}PastFace`];

/**
 * Blend this frame's light into a history: two passes. The first mixes the new frame with what
 * was kept. The second copies the result, to be the kept history of the next frame.
 */
export function blendPasses(blend: Blend): PassSpec[] {
  const { name, input = 'noisy', share, follow = 'true', checked = 'true', adjust = '', inputs = [], helpers = '' } = blend;
  const [light, stats, face] = pastTargets(name);
  return [
    {
      target: historyTargets(name),
      inputs: [...GUIDES, input, ...pastTargets(name), ...inputs.filter((extra) => extra !== input)],
      fragment: `
#include "history"
${helpers}
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  Guide g = guideAt(here);
  fragColor = vec4(0.0);
  fragColor1 = vec4(0.0, 0.0, -1.0, -1.0);
  fragColor2 = vec4(0.0);
  if (!g.hit) return;
  vec4 fresh = texelFetch(u_${input}, here, 0);
  vec3 was = (${follow}) ? texelFetch(u_guideWas, here, 0).xyz : vec3(gl_FragCoord.xy, g.z);
  Past past = pastAt(g, was.xy, was.z, u_${light}, u_${stats}, u_${face}, ${checked});
  float age = past.found ? min(past.age + 1.0, 240.0) : 1.0;
  float share = max(${share}, 1.0 / age);
  vec3 old = past.light;
  ${adjust}
  float brightness = luma(fresh.rgb);
  fragColor = vec4(mix(old, fresh.rgb, share), age);
  fragColor1 = vec4(mix(past.moments, vec2(brightness, brightness * brightness), share), g.z, float(g.id));
  fragColor2 = vec4(g.n, mix(past.nearness, 1.0 / (fresh.a + 0.05), share));
}`,
    },
    {
      target: pastTargets(name),
      inputs: historyTargets(name),
      fragment: `
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  fragColor = texelFetch(u_${name}, here, 0);
  fragColor1 = texelFetch(u_${name}Stats, here, 0);
  fragColor2 = texelFetch(u_${name}Face, here, 0);
}`,
    },
  ];
}

/**
 * How unsure the blended light of each pixel is. It writes `<name>Lit`: rgb the light, a its variance.
 * The variance comes from the pixel's own history. A pixel with almost no history borrows from
 * the pixels around it, and counts as more unsure.
 */
export function variancePass(name: string): PassSpec {
  return {
    target: `${name}Lit`,
    inputs: [...GUIDES, name, `${name}Stats`],
    fragment: `
#include "guides"
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  vec4 own = texelFetch(u_${name}, here, 0);
  vec2 moments = texelFetch(u_${name}Stats, here, 0).xy;
  Guide g = guideAt(here);
  float boost = 1.0;
  if (g.hit && own.a < 4.0) {
    vec2 sum = vec2(0.0);
    float total = 0.0;
    for (int y = -3; y <= 3; y++)
      for (int x = -3; x <= 3; x++) {
        ivec2 at = here + ivec2(x, y);
        if (!onScreen(at)) continue;
        float w = alike(g, guideAt(at));
        sum += w * texelFetch(u_${name}Stats, at, 0).xy;
        total += w;
      }
    moments = sum / max(total, 1e-4);
    boost = 4.0 / max(own.a, 1.0);
  }
  fragColor = vec4(own.rgb, boost * max(moments.y - moments.x * moments.x, 0.0));
}`,
  };
}

/**
 * GLSL for a show pass: `unsureAt(here)` gives how unsure the light in a pixel is, 0..1, steadied
 * over the pixels around it so that it reads as a picture. `lit` is a target from `variancePass`.
 */
export const unsureView = (lit: string): string => `
float unsureAt(ivec2 here) {
  Guide g = guideAt(here);
  float sum = 0.0;
  float total = 0.0;
  for (int y = -2; y <= 2; y++)
    for (int x = -2; x <= 2; x++) {
      ivec2 at = here + ivec2(x, y);
      if (!onScreen(at)) continue;
      float w = alike(g, guideAt(at));
      sum += w * texelFetch(u_${lit}, at, 0).a;
      total += w;
    }
  return saturate(1.6 * sqrt(sum / max(total, 1e-4)));
}`;

/** Copy one target to another, to be read in the next frame. */
export function copyPass(from: string, to: string): PassSpec {
  return {
    target: to,
    inputs: [from],
    fragment: `void main() { fragColor = texelFetch(u_${from}, ivec2(gl_FragCoord.xy), 0); }`,
  };
}

/**
 * How much the light itself has changed since the last frame, apart from the noise. Two passes.
 * The first traces each pixel again with the random numbers its surface had one frame ago, and
 * compares the result with what that surface got then. The same random numbers give the same
 * path, so any difference is a real change in the scene: a lamp that moved or changed, a new shadow.
 * The second steadies that over the pixels around. It writes `change`: r is the share of the
 * light that changed, 0..1. Needs `noisyPast`, a copy of `noisy` from the frame before.
 */
export function changePasses({ scene, defines }: Sight): PassSpec[] {
  return [
    {
      target: 'replayed',
      inputs: [...GUIDES, 'noisyPast'],
      fragment: `${defines ?? ''}
#include "${scene}"
#include "camera"
#include "pathtrace"
#include "noisylight"
void main() {
  fragColor = vec4(0.0);
#ifdef SCENE_MOVES
  sceneTime = u_time;
#endif
  vec3 ro = camPos();
  vec3 rd = camRay(gl_FragCoord.xy);
  Hit h = intersect(ro, rd);
  if (h.t < 0.0) return;
  vec3 p = ro + rd * h.t;
  ivec2 was = ivec2(texelFetch(u_guideWas, ivec2(gl_FragCoord.xy), 0).xy);
  if (any(lessThan(was, ivec2(0))) || any(greaterThanEqual(was, ivec2(u_res)))) return;
  float reach;
  vec3 again = noisyLight(p, faceRay(h, rd), rd, matterOf(h.id, p), vec2(was) + 0.5, u_frame - 1.0, reach);
  float now = luma(again);
  float then = luma(texelFetch(u_noisyPast, was, 0).rgb);
  fragColor = vec4(abs(now - then), max(now, then), 0.0, 0.0);
}`,
    },
    {
      target: 'change',
      inputs: [...GUIDES, 'replayed'],
      fragment: `
#include "guides"
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  Guide g = guideAt(here);
  vec2 sum = vec2(0.0);
  for (int y = -4; y <= 4; y++)
    for (int x = -4; x <= 4; x++) {
      ivec2 at = here + 3 * ivec2(x, y);
      if (!onScreen(at)) continue;
      sum += alike(g, guideAt(at)) * texelFetch(u_replayed, at, 0).xy;
    }
  fragColor = vec4(sum.x / max(sum.y, 1e-4), 0.0, 0.0, 0.0);
}`,
    },
  ];
}

/** A run of "with holes" filter steps. */
export interface Atrous {
  /** Names the steps' targets. */
  name: string;
  /** The target to filter: rgb light, a variance. */
  input: string;
  steps: number;
  /** GLSL. How strongly a change in brightness stops the blur. '0.0' switches the test off. */
  stop: string;
  /** GLSL, may use `step` (int). False makes a step pass its input on unchanged. */
  active?: string;
  /** GLSL, may use `here`. Stretches the spacing of the pixels read. */
  scale?: string;
  /** Targets that `active` or `scale` read. */
  inputs?: string[];
  /** Keep the result of every step, as `<name>0`, `<name>1` and so on. Without it the steps share two targets. */
  keepEach?: boolean;
}

/** The passes of a filter run, and the name of the target that holds its result. */
export function atrousPasses(atrous: Atrous): { passes: PassSpec[]; output: string } {
  const { name, input, steps, stop, active = 'true', scale = '1.0', inputs = [], keepEach = false } = atrous;
  const targetOf = (step: number): string => `${name}${keepEach ? step : step % 2 ? 'B' : 'A'}`;
  const passes = Array.from({ length: steps }, (_, step): PassSpec => {
    const source = step === 0 ? input : targetOf(step - 1);
    return {
      target: targetOf(step),
      inputs: [...GUIDES, source, ...inputs.filter((extra) => extra !== source)],
      fragment: `
#include "atrous"
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  const int step = ${step};
  fragColor = (${active}) ? atrousStep(u_${source}, here, ${1 << step}, ${stop}, ${scale}) : texelFetch(u_${source}, here, 0);
}`,
    };
  });
  return { passes, output: targetOf(steps - 1) };
}

/** What the last pass of a denoising demo supplies. Every string is GLSL. */
export interface Show {
  /** Targets the pass reads, besides the guides. */
  inputs: string[];
  /** Statements that set `light` for the pixel `here`, whose surface is `g`. */
  shade: string;
  helpers?: string;
  /** The light already holds the surface's own colour, so do not multiply it in. */
  coloured?: boolean;
}

/** The last pass: the chosen light, with the surface's own colour put back. */
export function showPass({ inputs, shade, helpers = '', coloured = false }: Show): PassSpec {
  return {
    inputs: [...GUIDES, ...inputs],
    fragment: `
#include "guides"
${helpers}
void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  Guide g = guideAt(here);
  if (!g.hit) {
    fragColor = vec4(vec3(0.0), 1.0);
    return;
  }
  vec3 light = vec3(0.0);
  ${shade}
  fragColor = vec4(light${coloured ? '' : ' * g.tint'}, 1.0);
}`,
  };
}

/** The camera that looks into the parlour. */
export const PARLOUR_CAMERA = {
  target: [0, 1.4, 0] as [number, number, number],
  distance: 6.6,
  focal: 2.2,
  yaw: 0.12,
  pitch: 0.1,
  yawRange: [-0.6, 0.6] as [number, number],
  pitchRange: [0.0, 0.5] as [number, number],
};

export const PARLOUR: Sight = { scene: 'rayscenes/parlour' };

/** The label of the slider that sets how long a history remembers. Its share of the new frame is 1 / frames. */
export const FRAMES_LABEL = 'Frames in the blend';
