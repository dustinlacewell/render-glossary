---
name: Ray-traced translucency
aliases: Ray-traced refraction, Ray-traced transparency, RT translucency
summary: Rays that pass through glass and bend on the way, so that glass shows a true, bent view of what is behind it.
cost: Each layer of glass adds rays. Engines cap the count of layers.
fails: Past the cap, glass turns dark or falls back to a plain blend. Rough glass needs many rays.
related: ray-tracing, ray-traced-reflections, ray-traced-caustics, fresnel, translucent-shadows
---
A rasteriser draws glass last. It lays the colour of the glass over the picture behind it, like a tinted film. Nothing bends. A glass ball looks like a flat disc of colour.

Real glass bends light when the light goes in, and again when it comes out. A ball of glass turns the view behind it upside down. Thick glass is darker than thin glass. And glass reflects more at its edges. A ray can do all of this. It enters, bends, runs through the glass, and bends once more as it leaves.

Watch the striped wall through the glass. On the left the stripes pass straight through each piece. On the right the ball flips them and the block shifts them. Set the slider to 1 and the bending stops, since the glass then bends light no more than air does.
