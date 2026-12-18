---
name: Shadow acne
aliases: Surface acne, Self-shadowing artifacts, Shadow moire
summary: Stripes of false shadow on lit surfaces, caused by the limited resolution of the shadow map.
cost: Nothing. It is a fault, and the cure is a bias.
fails: The light skims the surface, which is where the stripes are widest.
related: shadow-bias, peter-panning, shadow-mapping
---
One texel of a shadow map covers a patch of surface, but stores a single depth: the depth at its centre. On a surface that slopes away from the light, half of that patch is a little farther from the light than the stored value, and half is nearer.

The far half fails the test against its own depth, and is drawn in shadow. The result is a pattern of stripes over every lit surface.

The stripes get wider as the light gets lower, because one texel then stretches over a longer strip of ground. The usual cure is a [[shadow-bias]].
