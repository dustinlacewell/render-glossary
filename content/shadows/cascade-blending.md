---
name: Cascade blending
aliases: Cascade transitions, Cascade fade
summary: A fade between two shadow cascades near their border, to hide the jump in sharpness.
cost: Two shadow lookups for the pixels in the blend band.
fails: The band still shows if the two cascades differ a lot in sharpness.
related: cascaded-shadow-maps
---
Each cascade of [[cascaded-shadow-maps]] has texels about two to three times larger than the one before. At the border, shadow sharpness changes in a single step. The step draws a visible line across the ground, and it moves with the camera.

Blending fixes it. In a band near the outer edge of a cascade, the shader looks up the next cascade as well and fades from one to the other.

The picture starts in the **Cascades** view. Switch to **Lit** to see the line itself.
