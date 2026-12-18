---
name: Self-shadowing
aliases: Self shadows
summary: An object casts shadows on its own surface, and not only on the things around it.
cost: Nothing extra with shadow maps or rays. It was costly with older methods.
fails: Bias trouble: a surface is very close to the thing that shadows it.
related: shadow-acne, shadow-bias, shadow-mapping
---
Older shadow methods drew a dark shape on the ground under an object, and stopped there. The object itself was lit as if nothing was in the way. A raised arm did not shade the chest.

Self-shadowing means the object is in the shadow test like everything else. Shadow maps and ray tracing give it for free, because they do not care which object a blocker belongs to.

It is also where bias is hardest, because the blocker and the receiver are close together and part of one surface. The rings here cross over each other. On the left they shade the ground only.
