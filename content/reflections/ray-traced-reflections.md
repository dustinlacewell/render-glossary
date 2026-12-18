---
name: Ray-traced reflections
aliases: RT reflections, RTR
summary: Each reflective pixel fires a ray into the real scene and shades what the ray hits.
cost: One ray and one shaded hit per pixel, plus a denoiser.
fails: Rough surfaces need many rays, so one ray per pixel is noisy.
related: multi-bounce-reflections, screen-space-reflections, hybrid-reflections, glossy-reflections
---
The renderer takes the view direction at a pixel, mirrors it about the surface normal, and traces that ray through the scene geometry. Whatever it hits is shaded and becomes the reflection.

This is the correct answer. It reflects objects that are off screen, behind the camera, or hidden behind other objects. [[screen-space-reflections]] and [[reflection-probes]] cannot do all three.

The cost is the ray itself and the shading of the hit point. Games keep it affordable with one ray per pixel or less, a roughness limit, and a denoiser.

Some props in this picture stand behind the camera. The chrome ball still reflects them.
