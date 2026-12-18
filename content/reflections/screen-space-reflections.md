---
name: Screen-space reflections
aliases: SSR, SSLR, Screen-space local reflections
summary: Reflections built from the picture already on screen, by marching a ray through the depth buffer.
cost: One screen pass. It does not grow with scene size.
fails: The reflected object is off screen or hidden behind another.
related: hi-z-ssr, stochastic-ssr, hybrid-reflections, ray-traced-reflections
---
The renderer has a colour and a depth for every pixel. For a reflective pixel it steps along the reflected ray and projects each step back to the screen. When the ray goes behind the stored depth, it has hit something, and the colour at that pixel becomes the reflection.

It needs no extra scene data and its cost does not grow with scene size. That made it the default reflection method for a decade.

It can only reflect what the camera sees. Reflections vanish for objects that are off screen or hidden, and the backs of objects are never there. Here the tower tops are above the frame, so their reflections stop short. The hit mask shows where rays find nothing. The depth buffer stores only the front of each object, so the march has to guess how thick things are.
