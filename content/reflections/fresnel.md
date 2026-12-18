---
name: Fresnel
aliases: Fresnel effect, Fresnel reflectance, Schlick approximation
summary: A surface reflects more light when you look along it than when you look straight at it.
cost: A few instructions per pixel.
fails: The Schlick curve is least exact for metals.
related: specular-highlights, glossy-reflections, split-sum-approximation
---
Look straight down at a pond and you see the bottom. Look across it and you see the sky. That change with angle is the Fresnel effect. Every material has it.

A renderer stores one number per material: the reflectance when you look head-on, called `F0`. Plastic, water and skin sit near 0.04. Metals sit much higher and tint the reflection. At a grazing angle every material goes to 1.

Most engines do not solve the full Fresnel equations. They use Schlick's approximation, one fifth-power curve from `F0` up to 1. The left side of the picture uses the head-on reflectance at every angle. The right side lets it rise toward the horizon.
