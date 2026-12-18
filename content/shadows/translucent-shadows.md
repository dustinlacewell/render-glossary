---
name: Translucent shadows
aliases: Coloured shadows, Transmittance shadows
summary: Shadows from glass and other see-through things, which tint the light they let through.
cost: A second shadow map that holds colour, or a ray that carries on through the glass.
fails: Many layers of glass, and light that bends as it passes through.
related: shadow-mapping, ray-traced-shadows
---
A plain shadow test has two answers: blocked or not. Glass, smoke and thin cloth are neither. They let some light through and colour it.

One method keeps a second shadow map. The first holds the depth of solid things. The second holds the colour of the see-through things in front of them. A lit pixel behind glass is multiplied by that colour.

With ray tracing, the shadow ray does not stop at glass. It picks up the tint and carries on until it reaches the light or something solid. Without either method, on the left, a pane of glass casts the same black shadow as a brick.
