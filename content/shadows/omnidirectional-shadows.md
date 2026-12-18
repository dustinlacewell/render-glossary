---
name: Omnidirectional shadows
aliases: Point light shadows, Cube shadow maps
summary: Shadows for a light that shines in every direction, from a shadow map with six faces.
cost: The scene is drawn six times for each such light.
fails: Six draws per light is costly, so engines allow only a few of these lights.
related: shadow-mapping, shadow-atlas
---
A shadow map is a view from the light in one direction. The sun has one direction and a spot lamp has a cone. A bare bulb has neither: it lights the whole room.

The answer is six shadow maps, arranged as the faces of a cube around the lamp. Each face looks out with a 90 degree view, so together they cover every direction. A pixel picks the face that looks toward it.

**Cube faces** shows the six views. The post, the crate and the ball each show up in a different one.
