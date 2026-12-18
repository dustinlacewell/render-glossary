---
name: Fireflies
aliases: Firefly noise, Hot pixels, Radiance clamping, Firefly clamping
summary: Single pixels that are far too bright. A rare path found a very bright light.
cost: The fix is cheap: cap how bright one path may be.
fails: The cap takes real light away. Bright reflections and light through glass get dimmer.
related: path-tracing, samples-per-pixel, russian-roulette, multiple-importance-sampling, ray-traced-caustics
---
Some paths are very unlikely and very bright. A path leaves the wall, bounces off a mirror and runs into a small lamp. One path in ten thousand does that, and it carries ten thousand times its share of light. On average that is correct. But in a picture with few samples, one pixel got it and its neighbours did not. That pixel is a white dot.

More samples fix it too slowly. The usual fix is a cap. No path may bring back more than a set amount. The dots are gone. The price is that the cap removes light, so the picture is a little too dark in those places.

The lamp here is small and the back wall is a mirror. On the left, bright dots lie all over the room, where a path found the lamp by way of the mirror. On the right each path is capped. Lower the limit and the dots go first, and then the room starts to lose light.
