---
name: Shadow mapping
aliases: Shadow maps, Depth map shadows
summary: The scene is drawn from the light first. Anything the light cannot see is in shadow.
cost: One extra draw of the scene for each light, then one texture read per pixel.
fails: The map has a fixed number of texels, so shadow edges turn blocky when the camera is close.
related: shadow-acne, shadow-bias, percentage-closer-filtering, cascaded-shadow-maps, ray-traced-shadows
---
A point is in shadow when something sits between it and the light. Shadow mapping answers that with one picture.

First the renderer draws the scene from the light's position and keeps only the depth: how far the light reaches in each direction. That picture is the shadow map.

Then, for each pixel on screen, it works out where the pixel lies in the light's view and how far from the light it is. If that distance is greater than the one stored in the map, something nearer blocked the light, and the pixel is in shadow.

Nearly every game uses this. The **From the light** view shows the map itself. Lower the map size to see its texels in the shadow edges.
