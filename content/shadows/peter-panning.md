---
name: Peter panning
aliases: Detached shadows, Shadow detachment
summary: A shadow that starts a short way from the object that casts it, so the object seems to float.
cost: Nothing. It is a fault caused by too much bias.
fails: Small and thin objects that stand on the ground. A short one can lose its whole shadow.
related: shadow-bias, shadow-acne, contact-shadows
---
A [[shadow-bias]] pushes the whole shadow away from the light. A little is needed. Too much, and the shadow no longer starts where the object meets the ground.

The eye reads the gap as height. A post whose shadow starts ten centimetres from its foot looks as if it hovers. The name comes from Peter Pan, whose shadow was not attached to him.

The left side of the picture uses a small bias. The right side uses the slider value. The fix is a better kind of bias, a tighter fit of the shadow map, or [[contact-shadows]] to fill the gap.
