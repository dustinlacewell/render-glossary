---
name: Percentage-closer soft shadows
aliases: PCSS, Contact-hardening shadows
summary: Shadow map filtering whose blur grows with the distance between the shadow and its caster.
cost: A search of about 16 reads, then a filter of 16 to 64 reads, per pixel.
fails: The blocker search averages depths, so overlapping shadows at different depths get the wrong softness.
related: percentage-closer-filtering, soft-shadows, penumbra, ray-traced-shadows
---
A real shadow is sharp where it touches the thing that casts it, and grows softer with distance. [[percentage-closer-filtering]] cannot do that: its blur has one width.

PCSS adds a step. Before filtering, it searches the shadow map around the pixel for blockers and averages their depths. The gap between that depth and the pixel, times the size of the light, gives the width the [[penumbra]] should have here. Then it filters with that width.

Look at the pole's shadow. On the right it is crisp at the base and wide at the tip. On the left it has one softness along its whole length.
