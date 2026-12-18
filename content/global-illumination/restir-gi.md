---
name: ReSTIR GI
aliases: ReSTIR global illumination, Spatiotemporal reservoir resampling
summary: Pixels share their rays. Each pixel keeps the most useful ray from its neighbours and from earlier frames.
cost: One new ray per pixel, a small record stored per pixel, and one checking ray.
fails: Shared rays make noise that moves in blotches. Reuse across a hard edge gives wrong light there.
related: restir, ray-traced-global-illumination, global-illumination, virtual-point-lights
---
With one ray per pixel, most rays find little light and a few find a lot. The picture is noise. But the pixel next door has almost the same view. A ray that found bright light for one pixel is very likely a good ray for the other.

ReSTIR GI uses that. Each pixel keeps a small record: where its ray landed and how much light was there. Then each pixel looks at the records of pixels near it and keeps one, with a chance in proportion to the light it carries. The kept ray is weighted so that the average stays correct. One more ray checks that the pixel can see the point the kept ray found.

Both sides here fire one ray per pixel per frame, and no frames are averaged. The right side shares rays between neighbours. Real ReSTIR also reuses the records of earlier frames. This demo leaves that out.
