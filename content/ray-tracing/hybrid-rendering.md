---
name: Hybrid rendering
aliases: Hybrid ray tracing, Hybrid pipeline
summary: Rasterise what the camera sees. Use rays only for what a rasteriser cannot do.
cost: One ray or less for each pixel for each effect, and a denoiser for each.
fails: Two systems must agree. Things often look different in a reflection from how they look on screen.
related: ray-tracing, ray-queries, ray-traced-reflections, ray-traced-shadows, ray-traced-ambient-occlusion, hybrid-reflections
---
A rasteriser is very fast at one thing: which surface is in each pixel. It is poor at anything that needs to see past the camera's view. It has to fake shadows with [[shadow-mapping]], reflections with [[screen-space-reflections]], and soft shade with [[ssao]].

A hybrid renderer keeps the rasteriser for the first job and hands those three to rays. From each pixel's surface a ray goes to the sun for shadow. One goes along the reflection. A few go out to see how open the point is. This is how nearly every game with ray tracing works today.

The first choice is the rasterised part alone: colour and plain light, no shadows, and a mirror ball that shows nothing. The second is what the rays add. The third is the two together.
