---
name: Indirect lighting
aliases: Indirect illumination, Bounce light, Bounced light
summary: The part of the light that has met at least one surface before it arrives.
cost: It is a part of the picture, not a technique. Each way to compute it has its own cost.
fails: Nothing. A renderer that leaves it out draws black shadows.
related: global-illumination, multi-bounce-lighting, color-bleeding, sky-light
---
Light reaches a surface in two ways. Direct light comes straight from a lamp, the sun or the sky. Indirect light has bounced off something first.

The picture can be split into the two. **Direct light** shows the strip of sun on the floor and little else: the room is nearly black. **Indirect light** shows only what has bounced. It is soft, it has no sharp shadows, and it takes the colour of the surfaces it came from.

In a room, most of what you see is indirect. That is why a renderer with direct light alone needs a fake ambient term, and why the fake never looks right.
