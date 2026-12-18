---
name: Surfel GI
aliases: Surfels, Surfel global illumination, GIBS
summary: Small discs are spread over every surface. Each disc gathers bounced light over time and shares it with the pixels it covers.
cost: A few rays per disc per frame. The number of discs is fixed, however many pixels there are.
fails: Where no disc covers a surface there is no light. A new surface takes some frames to fill in.
related: irradiance-caching, ddgi, surface-cache, ray-traced-global-illumination
---
Rays from every pixel are too much work. [[ddgi]] moves the work to probes in the air. Surfel GI moves it to discs that lie on the surfaces.

A surfel is a small disc with a position, a direction and a stored amount of light. Discs are made where the camera looks, until the surfaces in view are covered. Each disc fires a few rays per frame and adds the result to what it has stored.

A pixel finds the discs that cover it and blends their light.

The left side shows the discs, each in its own colour. The dark gaps are places that no disc reaches. Widen the spacing and the discs grow with it.
