---
name: Samples per pixel
aliases: spp, Sample count, Rays per pixel
summary: How many random paths are averaged for each pixel. More samples give less noise.
cost: Cost goes up in step with the count. Noise goes down only with its square root.
fails: To halve the noise takes four times the samples. Games get one or two and must denoise.
related: path-tracing, fireflies, importance-sampling, blue-noise-sampling, restir
---
A path tracer gets its answer by averaging random paths. One path for a pixel is one guess. The average of many guesses comes near the truth.

The trouble is how slowly. Four times the samples halve the noise. Sixteen times cut it to a quarter. A film frame may use thousands of samples for each pixel and take hours. A game has time for about one. So most of the terms in this group are ways to get more out of each sample, and a denoiser hides what is left.

Each choice here is one still frame at that count. From 1 to 4 the picture gets much better. From 16 to 64 costs four times the work again, and gets a little better.
