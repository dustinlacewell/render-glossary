---
name: Path tracing
aliases: PT, Monte Carlo path tracing, Unbiased rendering
summary: Follow each ray through many random bounces. The average of many such paths is the true picture.
cost: Hundreds of paths for each pixel for a clean still picture. Games trace one or two and denoise.
fails: With few paths the picture is noise. Small bright lights and light through glass are found slowly.
related: ray-tracing, global-illumination, samples-per-pixel, next-event-estimation, importance-sampling, russian-roulette
---
Classic [[ray-tracing]] follows mirrors and glass, and stops at any matte surface. So a matte wall gets light only straight from the lamp. Light that comes off one wall onto another is not there at all.

Path tracing goes on at matte surfaces too. A matte surface sends light every way, so the next direction is picked by chance. One path is one random walk through the room, and its answer is rough. The average of many paths gives every effect of light at once: soft shadows, [[color-bleeding]], [[indirect-lighting]], reflections of all of it.

On the left the ceiling is dark above the lamp and the shadows are black. On the right the orange wall and the teal wall tint the floor and the white ball, and no part of the room is black.
