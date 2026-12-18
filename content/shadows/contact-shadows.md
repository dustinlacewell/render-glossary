---
name: Contact shadows
aliases: Screen-space shadows, Screen-space contact shadows
summary: A short ray marched through the depth buffer toward the light, to catch small shadows the shadow map misses.
cost: About 8 to 24 depth reads per pixel for each light that uses it.
fails: It sees only what is on screen, and it has to guess how thick things are.
related: shadow-mapping, peter-panning, screen-space-reflections
---
A shadow map has too few texels for small things: pebbles, grass, the gap under a shoe. Its bias also eats the first few centimetres of every shadow.

Contact shadows patch that. For each pixel the shader marches a short ray toward the light through the depth buffer, the same way [[screen-space-reflections]] march. If the ray goes behind something on screen, the pixel is in shadow.

The ray is short, so it is cheap, and it only needs to cover the range the shadow map handles badly. The pebbles here are smaller than one texel of the shadow map. On the left they cast nothing.
