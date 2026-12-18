---
name: Next event estimation
aliases: NEE, Direct light sampling, Shadow rays, Explicit light sampling
summary: At each bounce, send one extra ray straight to a lamp. Do not wait for a path to find it by chance.
cost: One more ray at each bounce. It is the cheapest large gain in a path tracer.
fails: With many lamps it must pick one, and a bad pick is noise. Light that comes through glass is missed.
related: path-tracing, restir, multiple-importance-sampling, importance-sampling, ray-traced-shadows
---
A path that bounces at random finds light only if it runs into a lamp. A small lamp is a small target. Most paths miss it and bring back nothing, and a few bring back a lot. The picture is black with bright dots.

But the renderer knows where the lamps are. So at each surface the path meets, it also sends one ray right at the lamp. If nothing is in the way, the lamp's light is added there. Now every path brings back light at every bounce.

Both sides trace one path for each pixel in each frame. Make the lamp smaller. The left side gets worse fast, since the lamp is harder to hit. The right side does not care how small the lamp is. Turn the average on to see both settle on the same picture.
