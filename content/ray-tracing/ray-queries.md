---
name: Ray queries
aliases: Inline ray tracing, RayQuery, DXR 1.1 inline ray tracing
summary: One ray, traced right inside an ordinary shader. The shader gets the answer back and goes on.
cost: The ray itself. There are no hit shaders to set up and none to call.
fails: The shader must do all the shading itself. Many materials in one shader get hard to manage.
related: ray-tracing, ray-traced-shadows, hybrid-rendering, closest-hit-shader, any-hit-shader
---
The first ray tracing interface for GPUs was a pipeline of its own. A [[ray-generation-shader]] sends rays, and the GPU calls a [[closest-hit-shader]] or a [[miss-shader]] for each one. That is a lot of machinery when all you want is one yes or no.

A ray query is the small way. A pixel shader, or a compute shader, asks its question in the middle of its own code: is anything between this point and the sun? The GPU walks the [[bounding-volume-hierarchy]] and gives back the hit. The shader carries on with the answer.

This scene is rasterised. On the right its pixel shader asks one query for each pixel, toward the sun, and darkens the pixel when the way is blocked. That one line of work is all of [[ray-traced-shadows]].
