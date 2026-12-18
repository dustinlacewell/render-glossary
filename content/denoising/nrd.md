---
name: NRD
aliases: NVIDIA Real-Time Denoisers, ReBLUR, ReLAX, SIGMA
summary: A library of denoisers, one for each kind of signal: bounced light, reflections, shadows.
cost: A few milliseconds in each frame for each signal it cleans.
fails: Each signal has many settings. A wrong one gives blur, lag or blotches, and each game must tune them.
related: svgf, denoising, spatial-filtering, ray-reconstruction, hybrid-rendering
---
Soft bounced light, sharp reflections and shadows are different kinds of noise. One filter cannot be right for all three. NRD is a set of filters, each built for one. ReBLUR and ReLAX clean bounced light and reflections. SIGMA cleans shadows. A game feeds each one its own noisy signal and adds the results.

One idea from ReBLUR shows the thinking. With each ray, the renderer also stores how far the ray went before it met something. Where rays stop short, a surface is near, and the light changes over a short distance: think of the dark line where a ball meets the floor. The blur is kept small there. Where rays travel far, the light changes slowly, and the blur can be wide.

The left side blurs every pixel by the same width, and the dark contact under each object is washed away. The right side fits the width to the ray length. The other view shows that length.
