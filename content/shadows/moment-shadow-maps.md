---
name: Moment shadow maps
aliases: MSM
summary: A shadow map that stores four powers of depth, which removes most of the light bleeding of variance shadow maps.
cost: Four channels, one blur pass, then one read and some arithmetic per pixel.
fails: It needs high precision in the texture. With too little, faint noise and some bleeding return.
related: variance-shadow-maps, exponential-shadow-maps
---
[[variance-shadow-maps]] know two things about the depths in an area: the mean and the spread. That is not enough to tell one blocker from two, so light bleeds.

Moment shadow maps store the first four powers of depth. Four numbers pin the depths down much more tightly. The shader solves a small equation to find the tightest bound that fits them.

Look where the sign's shadow enters the wall's shadow. On the left, the variance method opens a bright gap. On the right most of that light is gone. A faint trace stays.
