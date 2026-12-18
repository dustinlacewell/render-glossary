---
name: Voxel cone tracing
aliases: VXGI, Voxel GI, SVOGI, Sparse voxel octree GI
summary: The scene is turned into a 3D grid of lit voxels, and wide cones are traced through its mip levels.
cost: The scene is voxelised each frame, or in parts. Then a handful of cones per pixel.
fails: Light leaks through thin walls, because a coarse voxel is part wall and part air. Memory grows fast with the size of the scene.
related: light-propagation-volumes, ray-traced-global-illumination, emissive-lighting, distance-field-ambient-occlusion
---
A ray samples one direction. Bounced light needs all directions, which takes hundreds of rays. A cone covers a whole bundle of directions at once.

The scene is first turned into voxels. Each voxel that holds a surface stores the light that the surface sends out. Then coarser copies are made, each voxel the average of the eight below it: a mip map in 3D.

A cone steps away from the pixel. Near the pixel it is thin, and it reads fine voxels. Far away it is wide, and it reads the coarse level whose voxels match its width. Six cones cover the space above a matte surface.

Glowing things light the scene with no extra work, because their voxels are bright. Switch to **What the voxels hold** to see the grid.
