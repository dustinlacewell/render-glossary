---
name: Variance estimation
aliases: Variance, Luminance variance, Moments buffer, Temporal variance
summary: A measure, for each pixel, of how much its frames disagree. It tells a filter how much to blur.
cost: Two extra numbers kept with each pixel of the history.
fails: A pixel with a short history has no good measure, and must borrow one from the pixels around it.
related: svgf, a-svgf, temporal-accumulation, spatial-filtering, boiling
---
A denoiser has to decide how hard to blur each pixel. Too little leaves noise. Too much wipes out detail. The right amount differs from place to place. A wall in plain lamp light is nearly clean after a few frames. The soft edge of a shadow stays noisy much longer, since each ray there either sees the lamp or does not.

So the denoiser measures. While it blends frames, it keeps two running means for each pixel: the brightness, and the brightness squared. The mean of the squares less the square of the mean is the variance. It is near zero when every frame gave the same answer, and large when the frames jump about.

The left side is the blended light. The right side is its variance. It is high where the light is bright and comes from a small part of what the surface sees, and low deep in shadow.
