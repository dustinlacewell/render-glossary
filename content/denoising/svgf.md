---
name: SVGF
aliases: Spatiotemporal variance-guided filtering
summary: A denoiser that blends over time, measures how unsure each pixel still is, and blurs each pixel only that much.
cost: One blend, one variance pass and five filter passes over the screen in each frame.
fails: It trusts its history too long when the light changes, and it blurs the picture in mirrors.
related: a-svgf, variance-estimation, a-trous-wavelet-filter, temporal-accumulation, albedo-demodulation, denoising
---
SVGF is the recipe that made one ray for each pixel usable. It has three parts. First, [[temporal-accumulation]] with [[reprojection]]. Second, [[variance-estimation]]: for each pixel, how much have its frames disagreed? Third, an [[a-trous-wavelet-filter]] that uses that answer.

The third part is the idea. A blur wants to pass over noise and stop at real edges in the light, such as the rim of a shadow. Both look the same in one frame: a jump in brightness. The variance tells them apart. Where a pixel's frames disagree a lot, a jump is likely noise, and the blur passes. Where the frames agree, a jump is real, and the blur stops.

The left side runs the filter with no such guide. Look under the balls: the shadows are washed out. The right side is guided, and the shadows hold. The other view shows the variance.
