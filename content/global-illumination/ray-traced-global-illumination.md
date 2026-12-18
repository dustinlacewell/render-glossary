---
name: Ray-traced global illumination
aliases: RTGI, Ray-traced GI
summary: Bounced light found by tracing real rays from each pixel into the scene.
cost: One ray or less per pixel per frame, on ray-tracing hardware, and a strong denoiser.
fails: One ray per pixel is noise. The denoiser that hides the noise blurs detail and lags when the light changes.
related: global-illumination, restir-gi, ddgi, screen-space-global-illumination, ray-traced-ambient-occlusion
---
This is the direct way. From each pixel, send rays in random directions over the surface. Where a ray lands, work out the light there. Average the answers.

The answer is right for any scene, on screen or off, moving or not. The trouble is the count. A smooth result needs hundreds of rays per pixel, and a game can afford about one.

Turn **Average frames** off to see what one frame gives: noise. Raise **Rays per pixel** and it gets better slowly. Four times the rays halve the noise. Games get there another way. They reuse the rays of earlier frames and of nearby pixels. That is the job of a denoiser and of [[restir-gi]].
