---
name: Reflection captures
aliases: Sphere reflection capture, Box reflection capture
summary: Unreal Engine's name for reflection probes.
cost: One cubemap read per pixel.
fails: Objects inside the capture shape reflect in the wrong place.
related: reflection-probes, parallax-corrected-cubemaps
---
Unreal Engine calls its [[reflection-probes]] reflection captures. A level designer places capture actors, and the engine stores a cubemap for each one.

A capture has a shape, sphere or box. The shape sets which surfaces use the capture and is also the proxy for parallax correction.
