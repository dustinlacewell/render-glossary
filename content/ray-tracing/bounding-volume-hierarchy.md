---
name: Bounding volume hierarchy
aliases: BVH, Acceleration structure
summary: A tree of boxes around the scene. A ray that misses a box skips all that is inside it.
cost: Memory for the tree, and time to build it. It must be rebuilt or refitted when things move.
fails: Long thin triangles and shapes that overlap make boxes that overlap, and rays must look in all of them.
related: tlas-and-blas, acceleration-structure-refit, ray-tracing, opacity-micromaps
---
A scene has millions of triangles. A ray cannot be tested against each one. The fix is to sort them into boxes. Put a box around everything. Split what is inside into two groups, with a box around each. Split those again, down to boxes that hold a few triangles.

A ray starts at the top. If it misses a box, nothing in that box matters, and half the scene is gone in one test. If it hits, it looks at the two boxes inside. A scene of a million triangles takes a few dozen tests in place of a million.

The colour here is the count of tests for each pixel. On the left every ray tests every ball. On the right the rays that pass through empty space do almost no work, and only rays that graze many balls cost much. The white lines are the boxes at one level of the tree.
