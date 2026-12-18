---
name: Importance sampling
aliases: IS, BRDF sampling, Cosine-weighted sampling
summary: Send the random rays where the light is likely to matter, and weight each one down to match.
cost: A little maths for each ray. It saves far more rays than it costs.
fails: A poor guess at what matters makes noise worse, not better.
related: multiple-importance-sampling, next-event-estimation, path-tracing, samples-per-pixel, glossy-reflections
---
A shiny floor sends light on in a narrow bunch of directions around the mirror direction. A ray sent anywhere else brings back light that the floor would hardly reflect. That ray is wasted.

Importance sampling picks directions by chance, but not evenly. It picks more often where the surface reflects more. Each ray is then divided by how likely it was, so the average is the same as before. The answer is the same and the noise is much lower.

Both sides trace one ray for each pixel. On the left the rays go evenly in all directions, and the reflections of the bright panels are lost in noise. On the right the rays follow the shape of the floor's reflection. Raise the roughness and the two sides come closer, since a rough floor does use all directions.
