---
name: Shadow bias
aliases: Depth bias, Slope-scaled bias, Normal offset bias
summary: A small offset in the shadow test that stops a surface from shadowing itself.
cost: Free.
fails: Too little leaves acne. Too much detaches shadows from their casters.
related: shadow-acne, peter-panning, light-leaking
---
To stop [[shadow-acne]], the renderer makes the shadow test a little forgiving. There are three common ways.

A **constant** bias subtracts a fixed distance. It is simple, but the amount that cures a surface the light skims is far too much for a surface that faces the light.

A **slope-scaled** bias grows with the angle between the surface and the light, so each surface gets about what it needs.

A **normal offset** moves the test point off the surface along its normal before the lookup. It needs the smallest depth bias of the three and is the usual choice today.

Raise the amount on each and watch for two things: stripes when there is too little, and a gap at the foot of the block when there is too much.
