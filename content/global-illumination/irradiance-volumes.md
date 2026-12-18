---
name: Irradiance volumes
aliases: Irradiance volume, Probe grid, Light grid
summary: A regular 3D grid of light probes that lights everything inside it.
cost: Memory for every probe in the grid. Eight probes blended per pixel.
fails: Light leaks through walls that are thinner than the probe spacing, and detail smaller than the spacing is lost.
related: light-probes, ddgi, volumetric-lightmaps, spherical-harmonics, light-propagation-volumes
---
Hand-placed [[light-probes]] cover the places a designer thought of. An irradiance volume covers all of them: probes on a regular grid through the whole space.

Any point then lies inside a box with a probe at each corner. It blends those eight and has its bounced light. Walls and floors can use the grid too, so no lightmap is needed.

The grid is coarse. Left of the divider each pixel gathers its own light, and corners and contact points are dark. Right of it those are gone. Look at the wall between the rooms as well. Probes on the bright side and probes on the dark side are blended across it with no test, so light shows up on the wrong side. Set the probes 2 m apart to make it worse. [[ddgi]] fixes this.
