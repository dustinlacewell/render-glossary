---
name: Color bleeding
aliases: Colour bleeding, Color bleed
summary: A coloured surface tints the things near it, because the light it sends back has its colour.
cost: It comes with any global illumination. It is an effect, not a technique.
fails: Nothing. Methods that drop it leave objects looking cut out of their scene.
related: global-illumination, indirect-lighting, multi-bounce-lighting, screen-space-global-illumination
---
White light hits a red wall. The wall keeps most of the green and blue and sends back the red. That red light lands on what is near.

Both sides of the picture have the same sun and sky. The right side adds the bounce. Look at the side of the crate that faces away from the sun, and at the ground at the foot of the wall. Change the wall colour and they follow.

It is the surest sign of real bounced light. A photo of a white shirt beside a green hedge has it. A render without it looks wrong, even to people who cannot say why.
