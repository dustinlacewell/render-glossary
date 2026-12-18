---
name: Multi-bounce lighting
aliases: Multiple bounces, Multi-bounce GI, Infinite bounces
summary: Light followed through more than one bounce.
cost: Each bounce costs as much as the first, unless the result of the last frame is fed back in.
fails: With one bounce only, a room that the lamp cannot see stays too dark.
related: global-illumination, indirect-lighting, multi-bounce-ambient-occlusion, surface-cache
---
The first bounce lights what the lit surfaces can see. The second bounce lights what those can see. Each bounce is dimmer than the last, by the colour of the surface it left.

In a white room that is not much dimmer. A white wall sends back four fifths of its light. So the bounces after the first add up to more than the first.

The corridor has daylight at the left end only. With 1 bounce the middle part is nearly black. Raise the slider and the light works its way round each turn.

Most real-time methods compute one bounce. They get the rest by lighting each bounce with the result of the last frame, which adds one more bounce per frame.
