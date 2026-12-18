---
name: Ray-traced ambient occlusion
aliases: RTAO
summary: Ambient occlusion from short rays traced into the real scene, so nothing off screen is missed.
cost: One or more rays per pixel, plus a denoiser.
fails: One ray per pixel is noisy, and the denoiser can smear fine contact shadows.
related: ambient-occlusion, gtao, ssao
---
Screen-space methods read the depth buffer, so they know only what the camera sees. Ray-traced ambient occlusion fires short rays into the scene geometry itself.

In this picture a deep shelf sits above the frame, and a crate stands behind a screen on the right. Neither is visible to the camera. The left side, in screen space, does not darken the wall under the shelf. The right side does.

Games fire one ray per pixel or fewer and clean up the noise with a denoiser. Ray length is the main setting: short rays are cheap and give contact detail only.
