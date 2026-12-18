---
name: Ray generation shader
aliases: Raygen shader, RGS
summary: The program that starts each ray. It decides where the ray begins and which way it points.
cost: Almost none. It runs once for each pixel, or once for whatever else needs rays.
fails: Nothing in the picture. A ray it never sends is a thing the picture never sees.
related: miss-shader, closest-hit-shader, any-hit-shader, ray-queries, ray-tracing
---
In a GPU ray tracing pipeline, this is the shader that runs first. It takes a pixel, makes a ray for it, calls the trace, and writes the colour that comes back.

A rasteriser has its camera built in: straight lines through one point. Here the camera is only code. Bend the rays and you have a fisheye. Start them side by side and you have a view with no perspective. Start them from random points on a disc, all aimed at one distance, and things nearer or farther than that distance blur, as with a real lens.

The left side is a pinhole. The right side has the same scene and the same hit shaders. Only this one shader has changed.
