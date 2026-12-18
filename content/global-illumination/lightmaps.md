---
name: Lightmaps
aliases: Lightmap, Baked lighting, Light baking
summary: Lighting worked out ahead of time and stored in a texture that covers the surfaces.
cost: Hours of baking before the game ships. At run time, one texture read per pixel.
fails: The light is frozen. A thing that moves casts no shadow in it, and a lamp that changes does nothing.
related: global-illumination, light-probes, volumetric-lightmaps, radiosity, baked-ambient-occlusion
---
Bounced light is slow to compute. In a scene that does not change, it never changes. So compute it once. A baker follows the light for as long as it likes and writes the answer into a texture laid over every wall and floor. That texture is the lightmap.

At run time the surface reads its texel and is done. Soft shadows and many bounces cost the same as no lighting at all.

A lightmap has few texels for the area it covers. Lower **Texels per metre** and the shadow edges turn into soft steps. Then move the ball. Its shadow stays where the ball was when the map was baked, and no new shadow follows it. Things that move need another answer, such as [[light-probes]].
