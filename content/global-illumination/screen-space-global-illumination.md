---
name: Screen-space global illumination
aliases: SSGI, Screen-space GI, SSDO
summary: Bounced light gathered from the picture itself, by marching rays through the depth buffer.
cost: A few screen-space rays per pixel and a blur. It needs no knowledge of the scene.
fails: Only what is on screen can send light. Turn the camera until the wall is out of view and its colour leaves the ground.
related: screen-space-reflections, ssao, ray-traced-global-illumination, color-bleeding, hi-z-ssr
---
The finished frame already holds lit surfaces. Screen-space GI uses them as the lights.

From each pixel, a few rays leave in random directions over the surface. They are marched through the depth buffer, the same way as [[screen-space-reflections]]. A ray that lands on a pixel brings back that pixel's colour.

The red wall here colours the ground and the sides of the ball and the crate that face it. It costs little, and it works for any scene with no setup.

Its limit is the screen. Turn the camera until the wall is out of the frame. The red goes, though the wall is still there.
