---
name: Ray tracing
aliases: RT, Whitted ray tracing, Recursive ray tracing
summary: To find what a pixel shows, follow a line from the eye into the scene and see what it meets.
cost: One search through the scene for every ray. Mirrors and glass add more rays at each hit.
fails: It gives hard shadows and perfect mirrors only. Soft light needs many rays, which is path tracing.
related: path-tracing, bounding-volume-hierarchy, ray-traced-reflections, ray-traced-shadows, hybrid-rendering
---
A rasteriser draws triangles onto the screen. It knows only what the camera can see. A ray tracer asks a different question: along this line, what is the first thing in the way? That question works from any point in any direction, so it can also be asked from a surface toward a light, or along a reflection.

The first ray leaves the eye through a pixel. Where it lands, one more ray goes to the sun to see if the point is in shadow. On a mirror the ray carries on in the reflected direction. In glass it bends, and splits in two.

The left side stops at the first hit, so the mirror ball and the glass ball are dead. The right side follows the rays on. Lower the slider and watch the reflections of reflections go dark one step at a time.
