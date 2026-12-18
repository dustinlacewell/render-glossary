---
name: Cascaded shadow maps
aliases: CSM, Parallel-split shadow maps
summary: Several shadow maps for the sun, each covering a larger area than the last, so near shadows stay sharp.
cost: The scene is drawn once more for each cascade: usually three or four times.
fails: A visible line can show where one cascade hands over to the next.
related: cascade-blending, virtual-shadow-maps, shadow-mapping
---
The sun lights everything to the horizon. One shadow map stretched over all of it leaves each texel metres wide, and near shadows turn to blobs.

Cascades split the view into ranges. A small map covers the ground at the camera's feet. A second, the same size in texels, covers a wider area beyond. Each one after covers more. Every pixel uses the smallest cascade that holds it.

Near shadows get fine texels and far shadows get coarse ones, which matches how large they appear on screen. The **Cascades** view colours each range.
