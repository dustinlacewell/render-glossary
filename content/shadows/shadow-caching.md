---
name: Shadow caching
aliases: Cached shadow maps, Static shadow caching
summary: Shadow map texels are kept from frame to frame. Only the parts that a moving object touched are drawn again.
cost: Memory for the kept maps. It saves most of the draw cost.
fails: A moving light, which makes every texel out of date at once.
related: virtual-shadow-maps, shadow-atlas, shadow-mapping
---
Most of a level does not move, and most lights do not move either. The shadow map of a still light over still geometry is the same every frame. Drawing it again is waste.

With caching, the renderer keeps the map. Each frame it finds what moved, and draws again only the part of the map those things cover: where they were, and where they are now.

The picture shows the shadow map of the yard, as the sun sees it. Only the ball moves. On the left every texel is drawn again each frame. On the right only a small patch is.
