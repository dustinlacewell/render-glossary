---
name: A-SVGF
aliases: Adaptive SVGF, Adaptive spatiotemporal variance-guided filtering, Temporal gradients
summary: SVGF that notices when the light itself has changed, and drops its history there.
cost: A second set of rays for part of the screen, to measure the change, on top of SVGF.
fails: Where it drops history the picture is noisy for a few frames. A wrong measure of change gives flicker.
related: svgf, ghosting, history-rejection, temporal-accumulation, variance-estimation
---
[[svgf]] checks its history against the shape of the scene. Same object, same depth, same facing: the history is used. That test cannot see light. When a lamp is switched on, every wall is still the same wall, so the old dark frames stay in the blend. The room brightens slowly, over half a second. Moving shadows smear the same way.

A-SVGF measures the light directly. It traces some pixels again with the very same random numbers they had in the last frame. The same numbers give the same path. So if the answer differs, the noise is not the cause. The scene is. Where that difference is large, the pixel gives the new frame a large share and lets the history go.

The lamp here switches between bright and dim. On the left the room fades after each switch. On the right it follows at once. The other view shows where a change was found.
