---
name: Temporal accumulation
aliases: Temporal filtering, Temporal reuse, Temporal integration, History buffer
summary: Blend each new noisy frame into a kept picture of the frames before, so the noise averages out over time.
cost: One kept picture and one blend for each pixel. It is the cheapest way there is to get more samples.
fails: It is always a little behind. Anything that moves or changes leaves a trail until the old frames fade.
related: reprojection, history-rejection, ghosting, disocclusion, denoising, samples-per-pixel
---
One frame has one ray for each pixel. Thirty frames have thirty. If the scene held still, the renderer could just average them. Temporal accumulation does that with one kept picture. Each new frame gets a small share of the result, and the rest is the kept picture.

The share sets the memory. A share of one part in thirty acts like the average of the last thirty frames or so. A smaller share gives a cleaner picture that reacts more slowly. A larger share reacts fast and stays noisy.

Move the slider. With few frames in the blend the right side is close to the raw noise on the left. With many it is smooth. The ball moves, so this demo also uses [[reprojection]] and [[history-rejection]], or the ball would smear.
