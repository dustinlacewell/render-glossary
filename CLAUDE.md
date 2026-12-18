# Render Glossary

## Look at the pictures before you report shader or layout work

The user wants you to check your own output with screenshots here. Do not hand a shader or a
page to the user unseen.

- One demo in every state of its controls, on one labelled sheet:
  `node tools/shots.ts <out dir> demo reflections/fresnel reflections/hi-z-ssr`
- Six moments of a demo that moves: `node tools/shots.ts <out dir> motion reflections/reflection-probes`
- Three shots of a demo at full size, to check edges and noise:
  `node tools/shots.ts <out dir> close reflections/screen-space-reflections`
- The start picture of every demo in a category on one sheet:
  `node tools/shots.ts <out dir> demo all/reflections`
- The real page of a term, or the home page: `node tools/shots.ts <out dir> page fresnel home`
- Read the JPEGs it writes. Fix what looks wrong, then shoot again.

`wm check-demos` proves a demo compiles, that each control changes the picture, and that no large
area is burnt to white. It does not
prove the picture is right. Only a look does.

## Demos

- A demo's final pass draws light, not display colour: `fragColor = vec4(light, 1.0)`. The runner
  averages 64 jittered frames into a still picture and tone maps it. Do not tone map or average in
  a demo. A diagnostic view that is already a display colour sets alpha to 0.
- A demo that needs one random ray in a frame reads `rand2(gl_FragCoord.xy, u_frame)`. A demo that
  needs n rays in a frame reads `rand2(gl_FragCoord.xy, u_frame, i, n)` for ray i. Do not add i to the
  first form: the next frame would fire the same rays again. Do not write the sequence out by hand.
- Set `animate` only when the picture changes with time. That switches the averaging off.

- Light that bounces comes from `src/shaderlib/bounce.glsl`: a few random rays each frame, averaged by
  the runner. `bounceDemo` in `src/demokit/bounce.ts` wraps it for a one-pass demo. In those demos the
  sky is a light that rays must reach. Do not add the flat ambient colour to them.
- A scene of exact shapes (balls, boxes, a floor) lives in `src/shaderlib/rayscenes/` and is traced with
  `analytic.glsl`. Paths through it come from `pathtrace.glsl`. A demo on such a scene is one call to
  `tracedDemo` in `src/demokit/traced.ts`. Do not write a second path tracer in a demo.
- A demo about what one frame looks like (noise, jagged edges, rare bright dots) sets `single: true`.
  The picture is then one frame and is not averaged.
- A demo that keeps history from frame to frame sets `animate: true`. The runner gives every pass
  `u_prevCam` and `u_prevTime`: the camera and the clock of the frame before. A target keeps its
  content between frames, so a pass may read a target that a later pass writes. It then reads last
  frame's content. A pass may not read a target that it writes itself: copy it with `copyPass`.
- Denoising demos are built from `src/demokit/denoise.ts`: `sightPass` (one noisy ray and the exact
  surface guides), `blendPasses` (history), `variancePass`, `atrousPasses` (filter) and `showPass`.
  The shader side is `guides.glsl`, `history.glsl`, `atrous.glsl` and `noisylight.glsl`. To compare
  two denoisers, build both chains and pick one in the show pass.
- A category names its cover term in `src/catalog/categories.ts`. `wm stills` draws the cover with
  the demo switched on over the whole picture.
- `tools/check-demos.ts` draws three frames. An effect that shows in fewer than one pixel in a thousand
  in three frames fails its "control changes nothing" test. Make the effect stronger. Do not weaken the test.
- A room that the camera looks into from outside has a `cutaway` flag in its scene. The camera's own
  rays skip one wall. Light rays do not.
- A control that the divider compares must be read only in the final pass. In a pass that draws to a
  texture, the divider would split the texture.
- WebGL does not allow `?:` between two structs. Use `if`.
- GLSL reserves many plain words. `partition`, `sample`, `flat`, `filter`, `input`, `output` and
  `common` are not usable as names.

- One demo for each term, at `src/demos/<category>/<term id>.ts`. It owns its scene and camera.
- A control stays only if moving it teaches something about that term. The divider already
  shows off and on, so no on/off switch.
- After a change to a demo's start picture, run `wm stills` to redraw the tiles.

## Deploy

A push to `main` runs `.github/workflows/pages.yml`. It type-checks, runs the tests, builds, and
publishes `dist/` to GitHub Pages. The site is served at `rendering.ldlework.com`. That name is set
in the repository's Pages settings and as a CNAME record in Cloudflare that points to
`dustinlacewell.github.io`. The workflow does not draw pictures. Run `wm stills` when a start picture changes, and
`wm social` when the landing page changes, and commit `public/`.

## Addresses and link previews

Every page has a real address: `/` is the library, `/volume/<category id>` a volume, `/<term id>`
a term. `src/ui/route.ts` owns them. The app is one script, but the build writes one HTML file
for each page (`tools/vite-pages.ts`), with that page's title, description and preview picture
from `src/ui/pageMeta.ts`. A link preview reads only that HTML. The build also writes
`sitemap.xml`, `robots.txt` and a `404.html` that loads the app.
