---
name: Surface cache
aliases: Lumen surface cache, Mesh cards, Card atlas
summary: The lighting of every surface kept in a low-detail texture, so that a ray can read light where it lands.
cost: The cache is refreshed a part at a time. A ray hit then costs one texture read.
fails: The cache is coarse and covers simple shapes only. Thin or complex meshes are missing from it and show up black or wrong.
related: lightmaps, final-gather, ray-traced-global-illumination, multi-bounce-lighting
---
A bounce ray lands on a wall. To know what light it brings back, the wall must be lit: its material read, its shadows tested, its own bounced light found. To do that at every ray hit costs more than the ray.

A surface cache does that work somewhere else. Each object is captured from a few sides into small textures. Those textures are lit and kept up to date a few at a time. A ray that lands on the object reads the cache.

The left side shows what the cache holds. It is blocky. On the right it is only the thing that rays land on, and the blocks do not show: each pixel averages many rays, which land on many squares. Raise the square size to find how coarse the cache can be before the final picture suffers.

The cache also holds the bounced light of the frame before. So each frame adds one more bounce for free.
