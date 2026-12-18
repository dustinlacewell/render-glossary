---
name: SSAO
aliases: Screen-space ambient occlusion, Crytek SSAO
summary: Ambient occlusion estimated from the depth buffer, by testing points scattered around each pixel.
cost: About 8 to 16 depth reads per pixel, then a blur.
fails: It sees only what is on screen. Occluders that are off screen or hidden do nothing.
related: ambient-occlusion, hbao, gtao, bilateral-blur
---
Crytek shipped the first version in 2007. It made ambient occlusion affordable, because it needs nothing but the depth buffer.

For each pixel, the shader scatters sample points in a small volume around the surface. It projects each one to the screen and compares it with the stored depth. A point that lies behind the stored depth is inside something. The share of buried points is the occlusion.

The first version scattered points in a full sphere. Half of that sphere is inside the surface itself, so flat open walls came out grey and outside edges came out bright. Later versions use a hemisphere along the normal. **Sample points** switches between the two.
