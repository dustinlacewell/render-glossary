---
name: Spatial filtering
aliases: Spatial denoising, Edge-aware blur, Edge-stopping filter, Cross-bilateral filter, Joint bilateral filter
summary: Clean one frame by averaging each pixel with the pixels around it that show the same surface.
cost: One read for each pixel in the neighbourhood. A wide filter in one pass costs hundreds of reads.
fails: On its own it leaves blotches that change every frame. It also blurs shadows and other detail in the light.
related: a-trous-wavelet-filter, bilateral-blur, temporal-accumulation, boiling, denoising
---
The pixels around a pixel are free samples. A wall lit by a lamp has nearly the same light in a pixel and in the pixel beside it. Average a patch of pixels and the noise drops.

A plain blur does that and ruins the picture. It mixes the light on the ball with the light on the wall behind it, and every edge glows. The fix is to ask before each neighbour is used. Is it the same object? Does it face the same way? Does it lie in the same plane? The renderer knows these things exactly, since they come from the camera's own ray and not from random rays. A neighbour that fails is left out.

The first choice is the raw frame. The second is a plain blur: look at the edge of the lamp and of the balls. The third takes only pixels on the same surface. This is the same idea as the [[bilateral-blur]] used for ambient occlusion.
