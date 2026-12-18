---
name: Software ray tracing
aliases: Software Lumen, Distance field tracing, SDF tracing
summary: Rays traced against a rough copy of the scene, with no ray tracing hardware.
cost: Far less than rays against real triangles. It runs on any GPU that can run compute shaders.
fails: The copy is coarse. Thin things are lost, corners are round, and sharp mirrors look wrong.
related: sphere-tracing, distance-field-shadows, distance-field-ambient-occlusion, surface-cache, ray-tracing
---
Hardware ray tracing tests rays against the real triangles, and needs a GPU built for it. Software ray tracing is for all the other machines. It does not trace the triangles. It traces a stand-in.

The usual stand-in is a distance field: a grid of numbers, each one the distance from that point to the nearest surface. A ray steps through it by [[sphere-tracing]]. That is fast, and it is enough for soft things such as bounced light and rough reflections. But the grid is coarse, so the scene it holds is a soft, rounded copy.

The ground here is polished so that the reflection rays show. On the left they are traced against the true shapes. On the right they are traced against a grid. Make the cells larger: the posts of the arch swell, the thin pole is gone, and the ball melts into the ground.
