---
name: Specular occlusion
aliases: Reflection occlusion, SO
summary: Dims a reflection where the thing it would reflect is blocked by nearby geometry.
cost: A few instructions per pixel on top of ambient occlusion.
fails: It is a fitted guess from the diffuse occlusion. It is weakest on very smooth surfaces.
related: ambient-occlusion, bent-normals, reflection-probes
---
A reflection probe does not know about a nearby slot or crease. It hands the bottom of a deep slot the same bright sky reflection as the open top. The crease glows, which is called light leaking.

Specular occlusion fixes it with the numbers already at hand. It takes the diffuse occlusion, the view angle and the roughness, and estimates how much of the reflection cone is blocked. A rough surface reflects a wide cone and is blocked about as much as diffuse light. A smooth surface reflects a narrow cone, which is either clear or not.

Look into the slots on the left side: they shine. On the right they go dark, as they should.
