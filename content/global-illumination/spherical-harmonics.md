---
name: Spherical harmonics
aliases: SH, SH lighting, Spherical harmonic lighting
summary: A way to store light from all directions as a few numbers, with the fine detail left out.
cost: 9 numbers per colour for the usual three bands. A few multiplications to read.
fails: It keeps only broad shapes. A small bright light turns into a wide soft glow, and a strong light causes a dark ring on the far side.
related: light-probes, irradiance-volumes, precomputed-radiance-transfer, environment-mapping
---
The light arriving at a point is a picture on a sphere: a colour for every direction. Storing that picture takes a cube map. Spherical harmonics store it as a short list of numbers.

They work like the bass and treble of sound. The first number is the average light. The next three say which side is brighter. The next five add a little more shape. Everything finer is dropped.

The ball shows the light for each direction it faces. Left of the divider it is the real light: walls, sky and a small sun. Right of it is what nine numbers keep: a soft glow toward the sun, and a dark ring on the far side that is not real. Now switch to **A matte surface**. The two sides nearly match. A matte surface blurs the light by itself, so the detail that was dropped did not matter. That is why light probes use this form.
