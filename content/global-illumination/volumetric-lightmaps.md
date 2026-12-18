---
name: Volumetric lightmaps
aliases: Volumetric lightmap, Precomputed light volume, Adaptive probe volume
summary: Baked light probes on a 3D grid that is finer near surfaces, used to light things that move.
cost: Baked. More memory than hand-placed probes, far less than an even fine grid.
fails: The light is frozen like a lightmap. A thing lit by it does not shadow or colour the room.
related: lightmaps, light-probes, irradiance-volumes, spherical-harmonics
---
A [[lightmaps|lightmap]] holds the baked light on the walls. A volumetric lightmap holds the baked light in the air between them, for characters, smoke and anything else that moves.

It is a grid of [[light-probes]]. The grid is not even. Light changes fast near a wall, a door or a window, so the cells there are split into smaller ones. In the open middle of a room large cells will do.

The small balls are the probes. On the right there are more of them near every surface. Move the ball through the door and watch it go from the lit room to the dark one.
