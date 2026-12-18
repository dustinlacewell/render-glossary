---
name: Hi-Z SSR
aliases: Hierarchical-Z tracing, Hi-Z ray marching, HZB tracing
summary: Screen-space reflections that skip empty space with a mip pyramid of the depth buffer.
cost: One depth pyramid per frame, then fewer steps per ray.
fails: It has the same blind spots as SSR.
related: screen-space-reflections, stochastic-ssr
---
A plain screen-space march takes equal steps. Large steps miss thin objects. Steps of one pixel miss nothing, but a long ray then needs hundreds of them.

Hi-Z builds a mip chain of the depth buffer where each texel keeps the nearest depth of the four below it. A large texel then says: nothing in this whole block is closer than this. If the ray is in front of that depth, it jumps across the block in one step. If not, it drops one mip level and looks again.

The ray crosses open space in a few big jumps and slows only near geometry. It still tests every pixel it could hit, so it does not step over the thin poles. The step count view compares it with the one-pixel march.
