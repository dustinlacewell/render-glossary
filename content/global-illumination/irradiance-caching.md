---
name: Irradiance caching
aliases: Irradiance cache
summary: Bounced light is worked out at a few points only, and blended between them.
cost: An offline technique. It cuts the number of costly gathers by ten times or more.
fails: Too few points blur contact shadows and show as blotches.
related: final-gather, lightmaps, surfel-gi, light-probes
---
Bounced light on a matte wall changes slowly. Two points a hand apart get nearly the same light. So there is no need to gather it at every pixel.

An irradiance cache gathers at a sparse set of points and blends between them. It places points close together where the light changes fast, which is near corners and where objects meet. On open surfaces it places them far apart.

The orange dots are the cache points. See how they crowd into the corners. Widen the spacing until the right side stops matching the left. Offline renderers used this for years to make [[final-gather]] affordable.
