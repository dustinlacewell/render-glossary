---
name: DDGI
aliases: Dynamic diffuse global illumination, RTXGI
summary: A probe grid that is updated with rays every frame, and that tests which probes a point can see.
cost: Some hundreds of rays per probe per frame, spread over frames. Then eight probe reads per pixel.
fails: A probe inside a wall gives wrong light. The light follows a change over many frames, so fast changes lag.
related: irradiance-volumes, light-probes, ray-traced-global-illumination, light-propagation-volumes
---
DDGI takes the [[irradiance-volumes|irradiance volume]] and fixes its two faults.

First, the probes are not baked. Each frame, every probe fires some rays, and the new result is blended into the old. The light follows doors that open and lamps that move.

Second, each probe also stores how far it can see in every direction. A point that wants to use a probe compares its own distance with the stored one. If the probe cannot see the point, a wall is between them, and that probe is left out.

The picture shows the second part. Left of the divider the grid is blended plainly, and light from the sunny room leaks onto the floor and the wall of the dark room. Right of it the test is on, and the leak is gone.
