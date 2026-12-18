---
name: Distance field ambient occlusion
aliases: DFAO, Signed distance field AO
summary: Ambient occlusion read from a distance field, which stores how far each point is from the nearest surface.
cost: A handful of volume texture reads per pixel.
fails: Thin objects and fine detail, which a coarse distance field cannot hold.
related: ambient-occlusion, baked-ambient-occlusion, ray-traced-ambient-occlusion
---
A signed distance field is a volume that stores one number for each point in space: the distance to the nearest surface. With it, questions about nearby geometry are cheap.

To get occlusion, the shader steps a short way out along the normal and reads the field. On open ground the distance grows as fast as the step. Near other geometry it grows more slowly. The shortfall is the occlusion.

It needs no rays and has no noise. It also works for occluders that are off screen, which screen-space methods miss. Unreal uses it for large, soft sky shadowing. The **Distance field** view shows the field itself.
