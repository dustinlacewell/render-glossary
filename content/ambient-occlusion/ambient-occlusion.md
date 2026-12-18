---
name: Ambient occlusion
aliases: AO, Sky occlusion
summary: Corners, creases and contact points get less sky light, so they are drawn darker.
cost: Depends on the method. From one texture read to several rays per pixel.
fails: It darkens by nearness alone. It does not know where the light really comes from.
related: ssao, gtao, ray-traced-ambient-occlusion, bent-normals, specular-occlusion
---
Stand in an open field and the whole sky lights you. Stand in a corner and the walls hide half of it. Ambient occlusion is that loss of sky light, worked out for every point on screen.

For each point, the renderer asks how much of the hemisphere above the surface is blocked by something near. A fully open point keeps all its sky light. A point deep in a crease keeps little.

It applies to sky light and bounced light only. Light that comes straight from a lamp or the sun has its own shadows. Engines that darken direct light with it get dirty-looking pictures.

The picture here uses traced rays, which is the exact answer. **Reach** sets how far a ray looks for a blocker.
