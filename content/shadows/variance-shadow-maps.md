---
name: Variance shadow maps
aliases: VSM
summary: A shadow map that stores depth and depth squared, so it can be blurred like an ordinary texture.
cost: Two channels in place of one, one blur pass, then one read per pixel.
fails: Light bleeds through where the shadows of a near thing and a far thing overlap.
related: exponential-shadow-maps, moment-shadow-maps, percentage-closer-filtering
---
[[percentage-closer-filtering]] is slow because a depth map cannot be blurred ahead of time. Variance shadow maps change what is stored so that it can be.

The map holds two numbers for each texel: the depth and the depth squared. Both can be blurred, mip-mapped and filtered by the graphics card. From the two blurred values the shader gets the mean and the variance of the depths in the area. A formula called Chebyshev's inequality then gives an upper bound on how much of the area is lit.

It is an upper bound, and that is the weakness. Where two blockers at different depths meet in the map, the variance is large and the bound is loose. Light appears inside what should be solid shadow. Here a sign high on a pole throws its shadow across the shadow of a low wall. Where the two overlap, a bright gap opens. The slider cuts off the low end of the bound, which hides the bleeding and also thins the soft edges.
