---
name: Hybrid reflections
aliases: SSR with ray-traced fallback, Hybrid SSR
summary: Screen-space reflections first, then a second method for every ray that finds nothing on screen.
cost: A screen pass for every pixel, plus the fallback for the misses.
fails: A seam can show where the two methods meet.
related: screen-space-reflections, ray-traced-reflections, reflection-probes
---
[[screen-space-reflections]] are cheap but miss whatever the camera cannot see. A hybrid system keeps the screen-space hit where there is one and sends the misses to a fallback.

The fallback is a quality setting. A sky colour is free. A [[reflection-probes|reflection probe]] is one texture read. A traced ray is correct and the most costly, but only the missed pixels pay for it.

An orange ball hangs above the frame. Only the fallback can reflect it. The **Source** view shows which pixels each method supplies.
