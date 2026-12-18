---
name: Shader execution reordering
aliases: SER, Ray sorting, Coherence sorting
summary: Sort the rays by the shader they are about to run, so that the GPU runs one shader at a time.
cost: The sort itself. It pays off only when rays are scattered over many shaders.
fails: First rays from the camera are already in order, and the sort is then pure cost.
related: closest-hit-shader, path-tracing, ray-generation-shader
---
A GPU is fast when the pixels it works on side by side all do the same thing. First rays from the camera are like that. Neighbours land on the same wall and run the same shader.

After one bounce that is over. Each ray went its own random way. One pixel's ray is on the wall, the next one's is on the ball, the next one's left the room. The GPU now has to run a mix of shaders side by side, each with its own textures, and most of its lanes sit idle.

So the rays are sorted first. Each colour here is one hit shader, and each pixel shows the shader its bounced ray needs. On the left they are in pixel order, and it is a speckle. On the right each group of rays is sorted, and the same shaders sit in solid blocks. The picture that comes out is the same. It is only made faster.
