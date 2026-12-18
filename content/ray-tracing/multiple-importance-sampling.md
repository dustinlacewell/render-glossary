---
name: Multiple importance sampling
aliases: MIS, Balance heuristic, Power heuristic
summary: Use two ways to aim rays, and trust each one where it is the better of the two.
cost: Two rays in place of one, and the chance of each ray under both ways.
fails: It can only be as good as the better of its two ways. If both are poor, the result is poor.
related: importance-sampling, next-event-estimation, path-tracing, fireflies
---
There are two good ways to aim a ray from a shiny surface. Aim at the lamps, or aim where the surface reflects. Each one fails somewhere. Aim at a large lamp from a mirror-like plate, and almost no ray is in the one direction the plate reflects. Aim by a rough plate's reflection at a tiny lamp, and almost no ray finds the lamp.

Multiple importance sampling does both and weights them. For each ray it asks: how likely was the other way to pick this same direction? The way that was more likely to find it gets more of the say. The bad cases of each way are weighted down to almost nothing.

Four lamps go from tiny to large. Four plates go from smooth at the back to rough at the front. Try each way alone and see which corner of the picture turns to noise. Weighted together, all of it is clean.
