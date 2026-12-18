---
name: Planar reflections
aliases: Mirror camera, Planar reflection capture
summary: The scene is drawn a second time from a camera mirrored across a flat surface.
cost: The scene is drawn a second time for each mirror plane.
fails: The reflector is not flat, or there are many mirrors.
related: ray-traced-reflections, screen-space-reflections
---
For a flat mirror, the reflection is the same as the view from a camera flipped to the other side of the mirror plane. The renderer draws the scene from that camera into a texture. The mirror surface then reads that texture at its own screen position.

The result is exact, with off-screen objects included. It suits real mirrors, floors and calm water.

It works for one plane only, and it draws the scene twice. The **Mirrored camera** view shows the second render.
