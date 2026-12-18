---
name: Shadow volumes
aliases: Stencil shadows, Stencil shadow volumes
summary: Each object is stretched away from the light into a solid shape. Pixels inside any such shape are in shadow.
cost: The edges of every caster are stretched and drawn, which fills a great many pixels.
fails: Soft edges. The method gives a hard yes or no.
related: shadow-mapping, ray-traced-shadows
---
Before shadow maps were good, games such as Doom 3 used shadow volumes. The idea is geometric.

Take the outline of an object as the light sees it, and pull it away from the light to make a long solid: the volume of space the object shadows. Then, for each pixel, count how many volume faces lie in front of it. The stencil buffer does the counting. An odd count means the pixel is inside a volume.

The answer is exact for every pixel, with no texels and no bias. But the volumes cover huge areas of the screen, and the edges cannot be soft. **The volumes** view draws them as blue haze.
