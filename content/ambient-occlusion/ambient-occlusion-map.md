---
name: Ambient occlusion map
aliases: AO map, Occlusion texture, Cavity occlusion
summary: A texture that stores how open each point of a material is, baked from its fine detail.
cost: One texture read per pixel, often shared with the roughness and metalness map.
fails: It is baked for the detail alone. It knows nothing about the scene around the object.
related: baked-ambient-occlusion, micro-shadowing, ambient-occlusion
---
A material's normal map gives the look of joints, pores and seams without the geometry. Those details would also block sky light. The occlusion map stores that: white on open faces, dark in the cracks.

An artist bakes it from the high-detail model, alongside the normal map. At run time the shader multiplies sky light by it. It is usually packed into one channel of a texture next to roughness and metalness.

The wall here is one flat plane with a brick material. Without the map on the left, the mortar joints are lit as brightly as the brick faces.
