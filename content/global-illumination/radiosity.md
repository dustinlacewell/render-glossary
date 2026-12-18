---
name: Radiosity
aliases: Radiosity method, Patch radiosity
summary: Surfaces are cut into patches, and the light that passes between every pair of patches is solved.
cost: Slow, and done ahead of time. The work grows with the square of the number of patches.
fails: Matte surfaces only. Shadow edges are as coarse as the patches.
related: lightmaps, global-illumination, final-gather, multi-bounce-lighting
---
Radiosity is the oldest method here. It came from heat engineering, where the question was how much heat one plate sends to another.

Every surface is cut into patches. Each patch gets one value: how much light leaves it. A patch is lit by the lamp and by every other patch it can see, so the values depend on each other. The solver goes round and round until they settle. Each round adds one bounce.

Set **Bounces** to 1 and only the lamp's own light is there. Raise it and the ceiling fills in and the walls tint the floor. Shrink the patches to sharpen the shadows.

The result does not depend on the camera. So it is stored, most often in [[lightmaps]].
