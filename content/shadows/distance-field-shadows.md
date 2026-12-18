---
name: Distance field shadows
aliases: SDF shadows, Ray-traced distance field shadows
summary: Soft shadows from a march through a distance field, which knows how near the ray came to each object.
cost: Some tens of volume texture reads per pixel.
fails: Thin objects and fine detail, which a coarse distance field cannot hold.
related: distance-field-ambient-occlusion, soft-shadows, ray-traced-shadows
---
A distance field stores, for each point in space, how far the nearest surface is. A ray can march through it in big safe steps.

It also gets something a plain ray does not. At each step the field says how close the ray is to hitting something. A ray that passes very near an object is nearly blocked. The smallest ratio of that distance to the distance travelled is a good estimate of how much of the light is hidden.

So one ray gives a soft edge, with no noise. Unreal uses this for far shadows and for large lights. The slider sets how narrow the light is taken to be.
