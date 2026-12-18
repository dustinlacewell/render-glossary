---
name: Glossy reflections
aliases: Rough reflections, Blurry reflections
summary: Reflections on a surface that is not perfectly smooth, so the reflected picture is blurred.
cost: Many rays per pixel, or one ray plus averaging over time.
fails: Averaging over time smears when things move.
related: ray-traced-reflections, stochastic-ssr, prefiltered-environment-map, fresnel
---
A rough surface is made of tiny facets that point in slightly different directions. Each facet mirrors a different part of the scene. The eye sees the average, which is a blurred reflection.

The blur is not even. It is sharp where the reflected object touches the surface and wider with distance. A screen blur cannot copy that.

The honest method fires many rays inside a cone set by the roughness and averages them. Real-time renderers fire one random ray per pixel per frame, then average over time and over neighbouring pixels.
