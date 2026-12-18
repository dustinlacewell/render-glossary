---
name: Denoising
aliases: Denoiser, Real-time denoising, Noise removal
summary: Turning a picture made from far too few rays into a clean one, by sharing light between pixels and between frames.
cost: A few passes over the whole screen in each frame. It is far cheaper than the rays it stands in for.
fails: It guesses. Fine detail gets blurred, and things that move or change fast leave smears behind.
related: temporal-accumulation, spatial-filtering, svgf, path-tracing, samples-per-pixel
---
A game can trace about one ray for each pixel in each frame. A clean picture needs hundreds. The gap is closed by a denoiser. It does not trace more rays. It makes better use of the ones it has.

It shares in two directions. Over time: this pixel showed the same surface in the last frame, and the frame before, so their rays can be averaged in. That is [[temporal-accumulation]]. Over space: the pixels next to this one lie on the same wall and get nearly the same light, so their rays can be averaged in too. That is [[spatial-filtering]]. The exact facts of each surface, such as its depth and its facing, tell the filter where it may share and where it must stop.

Both sides here get the same one ray for each pixel in each frame. The left side shows it as it is. The right side is the same data after the denoiser.
