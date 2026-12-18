---
name: Emissive lighting
aliases: Emissive materials, Emissive surfaces, Self-illumination
summary: A surface that glows and, with global illumination, lights what is around it.
cost: Free to draw as a glow. To make it light the scene, the global illumination must find it.
fails: A small bright emissive surface is hard for random rays to find, so its light is noisy or missing.
related: global-illumination, voxel-cone-tracing, ray-traced-global-illumination, sky-light
---
A material can have an emissive colour: light it gives off by itself. A screen, a neon tube and a lava flow are drawn this way.

Without global illumination that is only a bright colour. The screen glows and the wall beside it stays black. An artist must then place a real lamp in front of every screen by hand.

With global illumination the glowing surface is a light. On the right the screen tints the room blue and the lamp tints its corner orange, with soft shadows. Nobody placed a light.
