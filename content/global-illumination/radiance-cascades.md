---
name: Radiance cascades
aliases: RC, Radiance cascade
summary: Layers of probes. Near layers have many probes with few rays each. Far layers have few probes with many rays each.
cost: A fixed amount of work per frame, whatever the number of lights. No noise.
fails: Light from a small lamp shows faint rings and soft leaks where the layers join.
related: ddgi, irradiance-volumes, ray-traced-global-illumination, global-illumination
---
Think of the shadow of a pole. Close to the pole the shadow has a sharp edge. Many points are needed to place that edge, but a few directions are enough to tell lit from shaded. Far from the pole the edge is wide and soft. Few points will do there, but each needs many directions to see how much of the lamp the pole hides.

Radiance cascades are built on that. The first layer has a probe every few pixels, with 4 short rays. Each next layer has a quarter of the probes and 4 times the rays, and its rays start where the last layer's rays stop. Every layer costs the same.

The layers are then joined from far to near. A ray that met nothing takes the answer of the rays of the next layer that point the same way.

The picture is a flat world seen from above. Left of the divider, each pixel fires a thousand rays. Right of it are the cascades. Lower **Cascades** and the light stops short.
