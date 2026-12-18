---
name: Percentage-closer filtering
aliases: PCF, Shadow filtering
summary: Runs the shadow test on several neighbouring texels and averages the results, to soften blocky edges.
cost: One texture read for each test: 9, 25 or 49 for the common sizes.
fails: The blur is the same width everywhere, so every shadow looks equally soft.
related: shadow-mapping, percentage-closer-soft-shadows, variance-shadow-maps
---
A shadow map cannot be blurred like a colour texture. Blurring depths gives depths that belong to no surface.

Percentage-closer filtering blurs the answers instead. It runs the pass-or-fail test on a square of texels around the lookup point and averages the results. A pixel near a shadow edge gets a value between lit and shadowed.

Graphics cards do a four-texel version of this in one read. Larger filters stack more of them. The cost grows with the square of the width.
