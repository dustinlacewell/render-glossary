---
name: Ray-traced shadows
aliases: RT shadows
summary: A ray is traced from each pixel toward the light. If it is blocked, the pixel is in shadow.
cost: One or more rays per pixel for each light, plus a denoiser.
fails: One ray per pixel is noisy in the penumbra until it is cleaned up.
related: shadow-mapping, soft-shadows, percentage-closer-soft-shadows
---
This is the direct way to ask the shadow question, with no map between. There are no texels, so there are no blocky edges, no bias to tune and no acne.

Soft shadows come free. A real light has a size. Aim each ray at a random point on the light, and the share of rays that get through is the exact [[penumbra]]: sharp at contact, soft with distance.

The cost is the rays. Games trace one per pixel per light and rely on a denoiser. Set the sun size to zero to compare hard edges with the shadow map on the left.
