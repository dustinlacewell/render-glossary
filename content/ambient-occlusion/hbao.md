---
name: HBAO
aliases: Horizon-based ambient occlusion, HBAO+
summary: Screen-space ambient occlusion that finds how high the surroundings rise above each pixel's surface.
cost: A few directions times a few depth reads per pixel, then a blur.
fails: The same blind spots as all screen-space methods. Thin objects can cast too much occlusion.
related: ssao, gtao, ambient-occlusion
---
SSAO counts buried points, which is crude. HBAO asks a geometric question instead: looking outward from this point along the surface, how high does the nearby scene rise?

The shader walks outward in several screen directions. In each one it keeps the highest angle it sees above the surface. That angle is the horizon. A high horizon all round means little sky is left.

The result follows the real shape of the scene more closely than SSAO and has less noise for the same cost. HBAO+ is NVIDIA's faster version of it.
