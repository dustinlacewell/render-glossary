---
name: TLAS and BLAS
aliases: Top-level acceleration structure, Bottom-level acceleration structure, Two-level BVH, Instancing
summary: Two levels of box tree. Each model has its own tree. One small tree on top holds where each copy stands.
cost: One bottom tree for each model, however many copies there are. The top tree is rebuilt each frame.
fails: Copies that overlap make top boxes that overlap. A ray must then walk into each of them.
related: bounding-volume-hierarchy, acceleration-structure-refit, ray-tracing
---
A [[bounding-volume-hierarchy]] over a whole game world would have to be built again each time a door opens. So the tree is cut into two levels.

A bottom level tree (BLAS) is built once for one model, in the model's own space. The top level tree (TLAS) holds only the copies: a box, a position and a link to a bottom tree. A hundred of the same tree in a forest share one bottom tree. A ray walks the top tree, and when it enters a copy it is moved into that model's space and walks the bottom tree.

The picture shows copies of one cluster. The left side draws the top boxes, one for each copy. The right side draws the boxes inside them. Move one copy. Its boxes go with it and none of them is built again. Only the small top tree changes.
