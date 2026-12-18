---
name: Bilateral blur
aliases: Depth-aware blur, Edge-preserving blur, Cross-bilateral filter
summary: A blur that does not mix pixels from different surfaces, used to clean up noisy ambient occlusion.
cost: One pass of some tens of reads per pixel, or two cheaper passes.
fails: Thin objects can lose their occlusion, and very noisy input stays blotchy.
related: ssao, hbao
---
Screen-space ambient occlusion takes too few samples to be smooth. It hides the lack with a noise pattern that repeats every few pixels, and then blurs the pattern away.

A plain blur would also smear the occlusion across object edges. Dark creases bleed onto the lit object in front, and a halo appears around everything.

A bilateral blur weights each neighbour by how alike it is. A neighbour at a very different depth, or with a different normal, belongs to another surface and gets no weight. Step the filter through its three settings and watch the edges of the blocks.
