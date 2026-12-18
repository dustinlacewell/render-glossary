---
name: Penumbra
aliases: Umbra and penumbra
summary: The partly lit band at the edge of a shadow, where only some of the light is hidden.
cost: It is a property of light, not a technique.
fails: Nothing. Renderers fail to draw it, not the other way round.
related: soft-shadows, percentage-closer-soft-shadows, ray-traced-shadows
---
A shadow from a light with a size has two parts. In the umbra the whole light is hidden. In the penumbra part of it shows.

Similar triangles give the width of the penumbra. It grows with the size of the light, and with the distance from the caster to the surface the shadow lands on. It shrinks to nothing at the point of contact.

Raise the bar and watch the orange band widen while the blue core narrows. Raise it far enough and the umbra is gone: no point on the ground has the whole light hidden.
