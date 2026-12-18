---
name: Acceleration structure refit
aliases: BVH refit, Refitting, BVH update
summary: When things move, keep the tree as it is and only resize its boxes.
cost: A small part of the cost of a new tree. That is why it is used for things that bend, such as characters.
fails: The boxes grow and overlap as things move apart. Rays get slower until the tree is built again.
related: bounding-volume-hierarchy, tlas-and-blas, ray-tracing
---
To build a good [[bounding-volume-hierarchy]] takes time. A character that walks changes shape each frame, and a new tree each frame costs too much.

A refit keeps the tree. Each leaf box is resized around its triangles where they are now, and each box above is resized around the two below it. That is fast. But the tree was sorted for where things were. Two balls that were neighbours and are now far apart still share a parent, and that parent's box now spans the gap.

Move the slider to send the balls to new places. On the left the tree is refitted, and the boxes turn huge. The colour shows that rays do far more tests. On the right the tree is built again and the cost stays low. Engines refit for some frames and then rebuild.
