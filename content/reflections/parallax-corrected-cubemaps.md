---
name: Box-projected cubemaps
aliases: Parallax-corrected cubemaps, Box projection, BPCEM, Sphere-projected cubemaps
summary: A reflection probe lookup that is corrected with a simple box or sphere that stands in for the room.
cost: One ray-box test and one cubemap read per pixel.
fails: The room is not box shaped, or the object does not lie on the box.
related: reflection-probes, reflection-captures
---
A plain probe lookup acts as if the room were infinitely far away. Box projection gives the room a size.

The shader intersects the reflected ray with a box that matches the walls. It then looks up the cubemap in the direction from the probe to that hit point. Reflections of the walls, floor and ceiling now land where they should and stay put when the camera moves.

The correction is exact only for things that lie on the box. Objects inside the room still reflect in the wrong place. The white ball shows it: its reflection is smeared across the floor. A sphere works the same way and suits round or outdoor spaces. Watch the wall stripes in the floor as the camera sways.
