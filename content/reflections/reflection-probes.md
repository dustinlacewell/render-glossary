---
name: Reflection probes
aliases: Environment probes, Cubemap probes, Local cubemaps
summary: A cubemap of the scene captured at one point and reused as the reflection for everything near it.
cost: One cubemap read per pixel. The capture is done ahead of time.
fails: The surface is far from the capture point, or the scene changed after the capture.
related: reflection-captures, parallax-corrected-cubemaps, environment-mapping, prefiltered-environment-map
---
A probe renders the scene in six directions from one point and stores the result as a cubemap. At run time a surface looks up the cubemap along its reflection direction. One texture read gives a reflection.

Probes are cheap and never fail to return something, so nearly every engine uses them as the last fallback.

The picture is only right at the capture point. Everywhere else the reflection is in the wrong place, and it slides when the camera moves. The camera sways here. Watch the probe reflection slide while the ray-traced side stays put. [[parallax-corrected-cubemaps]] fix a large part of the error.
