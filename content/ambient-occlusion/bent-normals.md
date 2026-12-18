---
name: Bent normals
aliases: Bent normal, Unoccluded direction
summary: The average direction of open sky at a point, used in place of the surface normal to look up sky light.
cost: Almost free when it comes out of the same pass as the ambient occlusion.
fails: One direction cannot describe an opening that splits in two.
related: ambient-occlusion, gtao, specular-occlusion
---
Ambient occlusion says how much sky a point sees. It does not say which part. Sky light is normally looked up along the surface normal, and in a crevice that can be the wrong way entirely.

The bent normal is the average direction of the rays that escape. The renderer looks up sky light in that direction.

The alcove here shows it. Its ceiling faces down, so the plain normal gives it green light from the ground. Its floor faces up, so the plain normal gives it blue from overhead. In truth both see only the orange horizon through the opening. With bent normals, both get orange.
