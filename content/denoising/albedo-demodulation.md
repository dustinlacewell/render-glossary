---
name: Albedo demodulation
aliases: Demodulation, Albedo modulation, Lighting-only denoising, Texture demodulation
summary: Divide the surface colour out before the denoiser runs, clean the light alone, and multiply the colour back in.
cost: One divide and one multiply for each pixel.
fails: Reflections and glass have no single surface colour to divide out, so they need their own handling.
related: svgf, denoising, spatial-filtering, nrd
---
What a pixel shows is two things multiplied: the colour of the surface, and the light that falls on it. Only one of them is noisy. The colour comes from a texture and is exact. The light comes from random rays.

A denoiser that works on the finished picture cannot tell them apart. To take out the noise it blurs, and the brick pattern, the stripes and every other fine detail of the textures blur along with it. So the renderer splits them first. It divides the colour out, which leaves a picture of the light alone, as if the room were made of white clay. That picture has no fine detail, so it can be blurred hard. Then the sharp colour is multiplied back in.

The left side denoises the finished colour, and the bricks are soft. The right side denoises the light alone. The other views show the two halves.
