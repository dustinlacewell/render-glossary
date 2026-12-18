---
name: Sphere tracing
aliases: Ray marching, SDF ray marching, Distance field ray marching
summary: Step along a ray by the distance to the nearest surface. That step can never pass through anything.
cost: A few dozen steps for each ray. Rays that graze a surface take many more.
fails: It needs a scene that can tell the distance to its nearest surface. A ray that runs out of steps misses.
related: software-ray-tracing, distance-field-shadows, distance-field-ambient-occlusion, hi-z-ssr
---
Some scenes are not triangles. They are a formula, or a grid, that tells for any point how far the nearest surface is. To find where a ray lands in such a scene, you march along it.

Equal steps are the plain way. Small steps are slow. Large steps jump right over thin things. Sphere tracing uses the distance itself. If the nearest surface is two metres off, the ray can go two metres in any direction and be safe. So it does that, and asks again. In open space the steps are long. Near a surface they shrink.

Both sides get the same count of steps. On the left the steps are equal: the rings break into beads and the floor comes out in stripes. On the right the rings are whole. The other view shows the steps used. The cost is at edges, where rays pass close by a surface and do not land on it.
