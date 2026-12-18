---
name: Final gather
aliases: Final gathering
summary: A last step where each pixel sends rays that read a rough stored solution. The roughness does not show.
cost: Many rays per pixel. Each ray only reads a stored value where it lands.
fails: Slow, and noisy when the rough solution has small bright spots.
related: radiosity, irradiance-caching, surface-cache, lightmaps
---
A rough solution of the bounced light is cheap to make: a few large patches, or a sparse photon map. Shown as it is, it looks bad. The left side is such a solution.

Final gather does not show it. Each pixel sends rays over its surface and reads the rough solution where they land. The pixel's own light is then an average of many patches, seen from its own position.

That fixes two things. The edges of patches vanish, because each pixel blends hundreds of them. And contact shadows come back, because rays from a pixel beside a block are stopped by the block.

Raise the patch size. The left side falls apart. The right side barely changes.
