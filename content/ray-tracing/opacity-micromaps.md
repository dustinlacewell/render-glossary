---
name: Opacity micromaps
aliases: OMM, Opacity micro-maps
summary: A coarse map on each triangle that marks parts as solid, as empty or as unknown, so that most rays need no shader.
cost: A few bits for each small triangle, made ahead of time from the texture.
fails: The edge of the shape is still unknown and still needs the shader. A map that is too coarse saves little.
related: any-hit-shader, bounding-volume-hierarchy, translucent-shadows, ray-traced-shadows
---
An [[any-hit-shader]] is slow. For each leaf card a ray touches, the fast search stops, runs shader code and reads a texture. A ray through a tree does that dozens of times.

But most of a leaf card is easy. The middle of the leaf is solid. The corners of the card are empty. Only the edge of the leaf needs a look at the texture. An opacity micromap splits each triangle into many small ones and stores one of three marks for each: solid, empty or unknown. The search reads the mark itself. It calls the shader only for unknown.

Yellow is where the shader must run. On the left that is the whole card. On the right it is only a thin band along the edge of the leaf. Split the triangles more times and the band gets thinner.
