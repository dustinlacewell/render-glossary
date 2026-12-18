---
name: Micro-shadowing
aliases: Micro shadows, AO-based self-shadowing
summary: Uses a material's occlusion map to shadow direct light in detail too small for the shadow map.
cost: A few instructions per pixel.
fails: The map has no direction in it, so the shadow cannot tell which side of a groove faces the light.
related: ambient-occlusion-map, ambient-occlusion
---
A shadow map sees geometry. It does not see the grooves, pores and mortar joints that exist only in a material's textures. Under a low sun those details stay fully lit, and the surface looks flat.

Micro-shadowing borrows the occlusion map. It reads the map value as the width of the cone of sky a texel can see. When the sun sits outside that cone, the texel is shadowed.

The wall here is one flat plane. Lower the sun toward the wall with the slider and watch the joints on the right side fall into shadow.
