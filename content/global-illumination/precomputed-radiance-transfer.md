---
name: Precomputed radiance transfer
aliases: PRT
summary: Each point of an object stores how it responds to light from every broad direction, with its own shadows included.
cost: A long bake. At run time, a few multiplications per point, whatever the lighting.
fails: The object must not change shape. Only soft, broad lighting works: no sharp shadows.
related: spherical-harmonics, light-probes, ambient-occlusion, bent-normals
---
A [[light-probes|light probe]] gives an object its light. It does not give it shadows: the object does not know that one of its own parts hides some of the sky.

Precomputed radiance transfer stores that knowledge. For each point of the object, a baker asks: if light came from this broad direction, how much would get here? The answer for all directions is stored as [[spherical-harmonics]], the same form as the light.

At run time the light is nine numbers and the point is nine numbers. Multiply them in pairs and add. The result has the soft shadows of the object on itself.

Turn the light. On the right the shadows inside the rings follow it, at no extra cost. On the left each point only knows which way it faces.
