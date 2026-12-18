---
name: Reflective shadow maps
aliases: RSM
summary: A shadow map that also stores the colour and position of what the light hits, so that each texel can act as a small bounce light.
cost: Two more layers in the shadow map. Then some tens of texel reads per pixel.
fails: Nothing tests whether the bounced light is blocked, so it passes through objects. One bounce only.
related: shadow-mapping, virtual-point-lights, light-propagation-volumes, color-bleeding
---
A [[shadow-mapping|shadow map]] is the scene as the light sees it. Every texel in it is a surface that the light hits. Those surfaces are where the first bounce starts.

A reflective shadow map stores more per texel: the position of the surface, the way it faces, and the colour of the light it sends back. Each texel is then a tiny lamp.

To light a pixel, read some texels near the pixel's own place in the map and add up their light.

The yellow wall here is in full sun. With the map's bounce it lights the shaded ground and the blue wall. Switch the view to see what the map stores.
