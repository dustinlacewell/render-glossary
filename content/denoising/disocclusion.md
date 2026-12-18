---
name: Disocclusion
aliases: Disoccluded pixels, Newly revealed pixels, History holes
summary: A part of the scene that was hidden in the last frame and can be seen now. It has no history to use.
cost: Nothing by itself. The work is in how the new pixels are filled.
fails: The new pixels are raw noise for some frames, or a blurred guess. Fast motion makes a wide band of them.
related: history-rejection, reprojection, temporal-accumulation, ghosting, variance-estimation
---
When a ball rolls to the right, floor comes into view on its left. In the last frame those pixels showed the ball. The floor there has never been lit by a single ray. [[reprojection]] looks for its history and finds none, or finds the ball's, which [[history-rejection]] throws out.

So these pixels start from nothing: one ray, then two, then three. For a few frames they are far noisier than the rest of the screen, in a band that follows every moving edge. The usual fix is to let the spatial filter work harder there. A pixel with almost no history is marked as very unsure, so the blur reaches further and fills it from its neighbours.

The left side shows the blended light alone, and the band behind the ball is plain to see. The right side fills it. The other view counts the frames of history in each pixel.
