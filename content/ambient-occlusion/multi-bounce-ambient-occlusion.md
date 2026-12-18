---
name: Multi-bounce ambient occlusion
aliases: Multi-bounce AO, Coloured AO
summary: Lightens ambient occlusion on bright surfaces, where light bounces back out of a crease.
cost: A few instructions per pixel.
fails: It is a curve fitted to typical scenes, not a simulation.
related: gtao, ambient-occlusion
---
Plain ambient occlusion treats a blocked ray as lost light. In truth the light hits the blocker and bounces. In a white room much of it comes back, so white creases are not very dark. In a black room almost none does.

The fix is a curve fitted to path-traced results. It takes the occlusion and the surface colour and returns a lighter value for bright surfaces. Because it works on each colour channel, a red crease also stays red and does not go grey.

Drag **Surface brightness** down and the two sides meet: on dark surfaces the correction does nothing.
