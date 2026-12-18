---
name: Light probes
aliases: Light probe, Probe lighting
summary: Points in the air that store the light arriving there, for moving things to read.
cost: A few numbers per probe. One blend of the nearest probes per object or per pixel.
fails: A probe knows the light at its own position only. Between probes the light is a guess, and it can come from the wrong side of a wall.
related: lightmaps, spherical-harmonics, irradiance-volumes, volumetric-lightmaps, reflection-probes
---
A [[lightmaps|lightmap]] covers surfaces that stand still. A character or a ball has no place in it. Light probes fill that gap.

A probe is a point in the air. At bake time the renderer measures the light that arrives at that point from every direction and stores it in a compact form, most often [[spherical-harmonics]]. At run time a moving object finds the probes around it, blends them, and uses the result as its bounced light.

The walk is in the shade of the wall, so bounced light is all the ball gets. Move it along the walk. Beside the red ground it picks up red. Beside the green ground it picks up green. Under the roof it goes dark. Left of the divider it has flat ambient light and looks pasted on. The small balls are the probes, and each one shows what it stores.
