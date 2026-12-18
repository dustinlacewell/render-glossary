---
name: Soft shadows
aliases: Area light shadows
summary: Shadows with a blurred edge, which every light with a real size makes.
cost: Depends on the method. Filtered shadow maps are cheap. Traced area lights are not.
fails: Cheap methods give the same softness everywhere, which the eye reads as wrong.
related: penumbra, percentage-closer-soft-shadows, ray-traced-shadows
---
A light that is a single point is either visible from a spot or hidden. Its shadows have a hard edge. No real light is a point. The sun is a disc and a lamp is a bulb.

From a spot near the edge of a shadow, part of the light is hidden and part shows. That spot is partly lit. The band of such spots is the [[penumbra]].

Its width depends on the size of the light and on how far the shadow has travelled from its caster. The left side of the picture has a light with no size. The slider sets the size on the right.
