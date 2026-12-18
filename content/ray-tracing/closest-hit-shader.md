---
name: Closest-hit shader
aliases: CHS, Hit shader
summary: The program that runs at the nearest thing a ray meets. It works out the colour to send back.
cost: It is the costly part of a ray, since it reads textures and may send more rays of its own.
fails: Each material can have its own shader. Rays that land on many materials make the GPU jump between them.
related: any-hit-shader, miss-shader, ray-generation-shader, shader-execution-reordering, ray-queries
---
The GPU walks the [[bounding-volume-hierarchy]] and finds the nearest triangle on the ray. Then it calls the closest-hit shader that belongs to that triangle's material.

The shader is told very little: which triangle, where on it, and how far the ray went. From that it finds the surface's facing and its texture colour. Then it does what a pixel shader does. It lights the point, and it may send a shadow ray or a reflection ray of its own.

The choices show what the shader has to work with, step by step: the distance, the facing, the material. The right side is the finished job, with light, shadow and reflection.
