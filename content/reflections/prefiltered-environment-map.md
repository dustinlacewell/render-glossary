---
name: Prefiltered environment map
aliases: Prefiltered cubemap, Specular IBL, Roughness mips
summary: An environment map blurred ahead of time, with one blur level for each roughness.
cost: One cubemap read per pixel. The blur is computed ahead of time.
fails: The blur is round, so stretched reflections at grazing angles are lost.
related: environment-mapping, split-sum-approximation, glossy-reflections
---
A rough surface reflects a whole cone of directions. Averaging that cone at run time would cost many texture reads per pixel.

The average is done once, ahead of time. Each mip level of the cubemap holds the environment blurred for one roughness: sharp at the top level, very soft at the last. At run time the shader picks the mip from the roughness and reads once.

It is the first half of the [[split-sum-approximation]]. The second half supplies the strength of the reflection.
