---
name: History rejection
aliases: History validation, Disocclusion test, Reprojection test, Geometry test
summary: A test, for each pixel, of whether the history it found really belongs to the surface it shows now.
cost: A few compares for each pixel, against the depth and facing kept with the history.
fails: A test that is too strict throws good history away and leaves noise. One that is too loose leaves ghosts.
related: ghosting, disocclusion, reprojection, temporal-accumulation, a-svgf
---
[[reprojection]] tells a pixel where its surface was in the last frame. It cannot tell whether that surface could be seen there. Maybe a ball was in front of it. Then the history at that place is the ball's light, and to blend it in would paint a faded ball onto the floor.

So each pixel checks what it found. Along with the light, the history keeps the depth of the surface, which way it faced, and which object it was. If these do not match the surface the pixel shows now, the history is from something else. It is thrown out, and the pixel starts again from the new frame.

Both sides follow the motion. On the left nothing is checked, and the ball drags a red smear behind it. On the right each pixel checks first. The price is the noisy band of [[disocclusion]], which is far better than a ghost.
