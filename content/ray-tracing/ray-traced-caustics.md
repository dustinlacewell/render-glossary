---
name: Ray-traced caustics
aliases: Caustics, Photon mapping, RT caustics
summary: The bright shapes that glass and water throw onto other surfaces when they focus light.
cost: High. The light must be followed from the lamp, through the glass, to where it lands.
fails: A path that starts at the camera almost never finds them. Without a special pass they are noise or are not there.
related: ray-traced-translucency, fireflies, path-tracing, next-event-estimation
---
Hold a glass of water in the sun and a bright curl of light lands on the table. The glass is a lens. It takes the light that fell on its whole width and brings it to a small spot. That spot is a caustic.

It is hard to render. The floor's shadow ray toward the lamp meets the glass, and the plain answer is "blocked". To get it right the renderer must know that light bends through the glass and lands here. Engines send rays or photons from the lamp through the glass and store where they land.

On the left the glass ball casts an ordinary dark shadow. On the right the light it focuses is there: a bright spot inside the shadow. Change how much the glass bends light, and the spot moves and changes size.
