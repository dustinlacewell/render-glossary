---
name: Split-sum approximation
aliases: BRDF LUT, Environment BRDF, DFG term, Split-sum
summary: Splits the image-based specular integral into a blurred cubemap and a small lookup texture.
cost: One 2D texture read per pixel.
fails: It assumes you look straight along the normal, so grazing reflections lose their stretch.
related: prefiltered-environment-map, fresnel
---
Lighting a surface from an environment map means integrating the light from every direction against the material's response. That integral is too slow to do per pixel.

The split-sum approximation breaks it into two parts that can each be stored. The first is the [[prefiltered-environment-map]]. The second is a two-channel texture indexed by view angle and roughness. It gives a scale and a bias, and the reflection strength is `F0 * scale + bias`.

The texture is the same for every scene, so engines ship it as a fixed file. This demo computes it live.
