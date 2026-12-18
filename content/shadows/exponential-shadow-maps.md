---
name: Exponential shadow maps
aliases: ESM
summary: A shadow map that stores an exponential of depth, so that a blur of the map gives a soft shadow test.
cost: One channel, one blur pass, then one read per pixel.
fails: Shadows fade out where they touch their casters, and a high sharpness overflows the numbers.
related: variance-shadow-maps, moment-shadow-maps, percentage-closer-filtering
---
Exponential shadow maps reach the same goal as [[variance-shadow-maps]] by a different trick. The map stores e raised to a constant times the depth. That value can be blurred ahead of time.

At lookup, the shader multiplies the blurred value by e raised to minus the constant times the pixel's depth. The product is close to 1 where the pixel is in front of the stored depth and falls away smoothly behind it.

The constant sets how fast it falls. A low value gives soft shadows that fade out near contact, so objects seem to float. A high value is sharp and correct, but the exponential grows past what a texture can hold. Engines pick a value in between.
