---
name: Firefly suppression
aliases: Firefly filter, Outlier rejection, Anti-firefly filter, Radiance clamping
summary: Taking out single pixels that are far too bright, before the denoiser spreads them into blobs.
cost: A look at the eight pixels around each pixel.
fails: It removes real light too. Small bright highlights get dimmer.
related: fireflies, denoising, spatial-filtering, boiling
---
[[fireflies]] are bad in a raw picture. In a denoised one they are worse. A filter spreads each pixel's light over its neighbours. One pixel that is a thousand times too bright becomes a bright blob sixty pixels wide. The blob lasts as long as the history remembers it. The picture is covered in slow, soft blotches.

So the fireflies must go before any filter runs. The test is simple: compare each pixel with the pixels around it. A real bright area has bright neighbours. A firefly stands alone. Any pixel brighter than its brightest neighbour is brought down to that level.

This room has a mirror wall and a small, very bright lamp, which makes many fireflies. Both sides run the same denoiser. On the left it gets the raw rays, and the walls are blotchy. On the right the fireflies are taken out first.
