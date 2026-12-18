---
name: Boiling
aliases: Temporal instability, Shimmer, Blotchy noise, Low-frequency noise
summary: Soft blotches that crawl and change from frame to frame, left by a filter that had too few rays to work with.
cost: It is a fault. The cure is more history, which costs lag.
fails: It shows most where history is short: behind moving things, and when the camera turns fast.
related: spatial-filtering, temporal-accumulation, ghosting, variance-estimation, firefly-suppression
---
A spatial filter turns fine noise into coarse noise. Average a patch of pixels with one ray each, and the result is smooth, but it is still a guess, a little too bright or too dark. The patch next door gets its own guess. In one frame that reads as soft, cloudy blotches.

The trouble starts in the next frame. All the rays are new, so every patch gets a new guess. The blotches change shape and place sixty times a second. A still picture looks fine. The moving picture seethes, like water at a boil.

The cure is to make the input steady before the filter sees it. Blend over time first, so that each frame's input is nearly the same as the last one's, and the filter's output holds still.

On the left the filter runs on each raw frame alone. On the right it runs after a blend over time. A still shows blotches on the left. The live picture shows them crawl.
