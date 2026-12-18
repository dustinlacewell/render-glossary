---
name: Global illumination
aliases: GI
summary: Light that is followed after its first hit, so that surfaces light each other.
cost: The most costly part of lighting. Every method in this group is a way to pay less for it.
fails: Cheap methods lag behind moving lights, leak through walls, or lose small detail.
related: indirect-lighting, color-bleeding, multi-bounce-lighting, ray-traced-global-illumination, lightmaps
---
Direct lighting stops at the first surface. The sun lights the rug, and that is the end of it. Everything the sun misses gets one fixed ambient colour, so a closed room looks flat.

Global illumination goes on. The sunlit rug sends light to the ceiling and the walls. They send some of it on to the floor. The room is then lit mostly by light that has bounced, as a real room is.

Look at the right side. The walls carry the red of the rug. The corners are darker than the open wall. The underside of the ball takes the colour of the rug. None of that is in the left side, and none of it was placed by hand.
