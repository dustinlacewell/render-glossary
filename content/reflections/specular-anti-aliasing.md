---
name: Specular anti-aliasing
aliases: Specular AA, Geometric specular anti-aliasing, Toksvig, Normal variance filtering
summary: Widens a highlight where the surface detail is smaller than a pixel, so it stops flickering.
cost: Two derivatives and a few instructions per pixel.
fails: It trades sparkle for a wider, duller highlight.
related: specular-highlights
---
A sharp highlight on a bumpy surface is a problem. In the distance many bumps fit inside one pixel, but the shader samples only one of them. From frame to frame the pixel flips between very bright and dark. This is specular aliasing, also called shimmer or fireflies.

The fix treats bumps that the pixel cannot resolve as extra roughness. The shader measures how much the normal varies inside the pixel, flattens that variation, and adds the same amount to the roughness. The highlight gets wider and dimmer, which is what the eye would see.

Watch the far part of the floor as the light moves.
