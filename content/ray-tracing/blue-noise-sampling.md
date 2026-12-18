---
name: Blue noise sampling
aliases: Blue noise, Blue noise dithering, Spatiotemporal blue noise
summary: Random numbers arranged so that pixels next to each other get values far apart.
cost: One small texture that is made ahead of time and tiled over the screen.
fails: It helps most at one to four rays for each pixel. With many rays it is no better than plain noise.
related: low-discrepancy-sequences, samples-per-pixel, bilateral-blur, soft-shadows
---
With one ray for each pixel, there will be noise. The question is which kind. Plain random numbers, called white noise, clump. By chance, several pixels in a row get almost the same value, and the eye sees a blotch.

Blue noise has the same spread of values but no clumps. Each pixel's value is far from its neighbours' values. The error is the same in total, but it sits in fine grain. The eye forgives fine grain, and a small blur takes it out. A blur cannot take out a blotch.

Both sides send one shadow ray for each pixel toward a wide sun. Look at the soft edge of the shadow. Then pick the blurred view: the right side comes out smooth, and the left side keeps its lumps. The last view shows the two noise patterns.
