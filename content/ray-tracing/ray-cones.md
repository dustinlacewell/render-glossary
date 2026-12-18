---
name: Ray cones
aliases: Ray cone texture LOD, Ray differentials, Texture LOD for ray tracing
summary: Track how wide a ray has become, so that the texture it lands on can be blurred to match.
cost: Two numbers carried with each ray.
fails: It is a rough guess of the true footprint. At shallow angles it blurs too much or too little.
related: ray-tracing, ray-traced-reflections, specular-anti-aliasing, hybrid-rendering
---
A rasteriser knows how much of a texture one pixel covers, and reads a blurred copy of the texture when that is a lot. This is mip mapping. Without it, far textures sparkle.

A ray is a line with no width, so a ray tracer has lost that knowledge. A reflection of a tiled floor is read at full detail however small it is in the picture, and it turns to sparkle and false patterns. A ray cone brings the width back. The ray starts as wide as one pixel and widens as it goes. A curved mirror makes it widen faster. Where the ray lands, its width picks how blurred a copy of the texture to read.

Look at the floor in the mirror ball and in the mirror wall. On the left the ray has no width and the tiles break up into noise. On the right the tiles fade to an even grey, which is correct. The other view shows the width of the cone.
