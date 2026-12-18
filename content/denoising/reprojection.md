---
name: Reprojection
aliases: Temporal reprojection, Motion vectors, Velocity buffer, Backward reprojection
summary: Finding where the surface in this pixel was on the screen one frame ago, so its history can be read from there.
cost: One motion vector for each pixel, written when the scene is drawn.
fails: It follows surfaces, not what is seen in them. Reflections, shadows and things behind glass move another way.
related: temporal-accumulation, history-rejection, disocclusion, ghosting
---
[[temporal-accumulation]] blends a pixel with its own past. But when the camera turns, the wall that was in this pixel is now twenty pixels to the left. The past of this pixel belongs to some other part of the wall. Blend them and the whole picture smears whenever anything moves.

Reprojection fixes the lookup. The renderer knows where each point is in the world, where the camera was in the last frame, and how each object has moved. From these it works out, for every pixel, where that same point was on the last frame's screen. That offset is the motion vector. The history is read from there.

The camera swings here. On the left the history is read from the same pixel, and nothing is sharp. On the right it is read from where the surface was. The other view shows the motion of each pixel as a colour.
