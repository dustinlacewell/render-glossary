---
name: Light propagation volumes
aliases: LPV, Cascaded light propagation volumes
summary: Bounced light is put into a coarse 3D grid and spread from cell to cell.
cost: A few passes over a small grid each frame. No rays.
fails: The grid is coarse, so light leaks through thin walls and has no fine detail. Light spreads only a few cells.
related: reflective-shadow-maps, voxel-cone-tracing, irradiance-volumes, ddgi
---
This method needs no rays and no baking. That made it one of the first to run in a game with lights that move.

It has two steps. First, light is put into the grid. Each cell that holds a sunlit surface gets the light that the surface sends back. A [[reflective-shadow-maps|reflective shadow map]] supplies those surfaces. Second, the light is spread. In each pass every cell takes a share of the light of its six neighbours. A cell inside a wall takes none.

Raise **Steps of spreading** and watch the light move out from the rug, one cell at a time. Switch to **The cells** to see how coarse the grid is. Light keeps moving the way it was going. The real method stores that direction as two bands of [[spherical-harmonics]] per cell. This demo stores one heading per cell, which is cruder.
