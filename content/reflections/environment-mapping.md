---
name: Environment mapping
aliases: Cubemap reflections, Reflection mapping, Skybox reflections
summary: Reflections read from a stored picture of the surroundings, indexed by direction only.
cost: One cubemap read per pixel.
fails: Nearby objects. The map knows direction only, not position.
related: reflection-probes, prefiltered-environment-map
---
An environment map is a picture of everything around a point, usually a cubemap. To shade a pixel, the renderer mirrors the view direction about the normal and reads the map in that direction.

It is the oldest reflection method still in use. It assumes the surroundings are infinitely far away, so it is right for the sky and wrong for nearby objects.

A plain lookup gives a perfect mirror on every surface. Rough surfaces need a [[prefiltered-environment-map]].
