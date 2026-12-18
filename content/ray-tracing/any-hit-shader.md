---
name: Any-hit shader
aliases: AHS, Alpha test in ray tracing
summary: A small program that runs for each thing a ray touches, and can say "this is a hole, go on".
cost: It stops the fast search to run shader code and read a texture. Leaves and fences make rays slow.
fails: It may run in any order and more than once for one ray, so it must not count on order.
related: opacity-micromaps, closest-hit-shader, translucent-shadows, ray-queries
---
A leaf in a game is not modelled leaf-shaped. It is a flat card with a picture of a leaf, and the texture says which parts are see-through. The tree of boxes knows only the card.

So when a ray touches the card, the search stops and calls the any-hit shader. The shader reads the texture at that point. If the point is see-through, it tells the ray to ignore the hit and go on. It runs for every card on the way, not only the nearest.

On the left there is no any-hit shader. The cards are solid, and so are their shadows. On the right the shader cuts the leaves out, and the shadows have the shape of leaves.
