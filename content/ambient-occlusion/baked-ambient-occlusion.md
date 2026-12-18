---
name: Baked ambient occlusion
aliases: Precomputed AO, Lightmap AO, Vertex AO
summary: Ambient occlusion worked out ahead of time and stored in a texture or on the vertices.
cost: One texture read per pixel. The work is done when the level is built.
fails: Anything that moves. The stored result does not follow it.
related: ambient-occlusion-map, ambient-occlusion, distance-field-ambient-occlusion
---
For geometry that never moves, the occlusion never changes. So it can be computed once, with as many rays as needed, and stored. At run time it costs one texture read and has no noise.

The limit is in the name. The ball here rolls from side to side. On the left, the dark patch it left on the ground stays where the ball was when the level was built. On the right, the occlusion is worked out each frame and follows the ball.

Engines combine the two: baked occlusion for the level, and a live method for the things that move.
