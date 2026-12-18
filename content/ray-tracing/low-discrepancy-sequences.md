---
name: Low-discrepancy sequences
aliases: Quasi-random sequences, Halton sequence, Sobol sequence, QMC, R2 sequence
summary: Lists of points that look random but fill space evenly, with no clumps and no gaps.
cost: The same as random numbers, or less. Some come from a table.
fails: The points have a pattern. If two uses share the same points, the pattern shows in the picture.
related: blue-noise-sampling, samples-per-pixel, importance-sampling, path-tracing
---
Throw random points at a square and they clump. Some places get three points and other places get none. Each gap is a part of the light that no ray looked at. That is where noise comes from.

A low-discrepancy sequence is a rule that places each new point in the largest gap left by the points before it. Take any count of points from the start of the list and they cover the square evenly. A renderer that uses them gets a cleaner picture from the same count of rays.

The left side is plain random points. The right side is a sequence. Move the slider: at any count, the right side has no holes. Each use in a renderer gets its own shift of the points, so that pixels do not all share one pattern.
