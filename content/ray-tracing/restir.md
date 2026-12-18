---
name: ReSTIR
aliases: ReSTIR DI, Reservoir-based spatiotemporal importance resampling, Reservoir resampling, RTXDI
summary: With many lights and one ray for each pixel, pixels share their best finds with their neighbours.
cost: One small record for each pixel, a few lookups in nearby pixels, and one shadow ray.
fails: Reuse across an edge or a shadow line gives wrong light there. The noise that is left moves in blotches.
related: restir-gi, next-event-estimation, importance-sampling, path-tracing, samples-per-pixel
---
A street at night has thousands of lights. [[next-event-estimation]] can afford one shadow ray for each pixel. Which light should it go to? A light picked by chance is most often far away and gives nothing.

ReSTIR picks in steps. First each pixel tries a few lights with no ray at all, only the cheap sum of how bright each would be here, and keeps one. A brighter light is more likely to be kept. Then each pixel looks at what the pixels near it kept. Their lights are likely to matter here as well, so it picks again among those. After that, the pixel traces its one ray to the light it ended with.

Sixty small lamps hang over this floor. Each side shows one frame with one shadow ray for each pixel. On the left the lamp is picked by chance. The middle choice keeps the best of eight tries. The last choice shares with neighbours as well. Real ReSTIR also reuses the picks of earlier frames, which this demo leaves out. [[restir-gi]] does the same for bounced light.
