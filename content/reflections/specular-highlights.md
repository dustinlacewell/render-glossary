---
name: Specular highlights
aliases: Specular, Phong highlight, Blinn-Phong, GGX highlight
summary: The bright spot where a surface mirrors a light toward the camera.
cost: One evaluation for each light per pixel.
fails: It shows lights only. The rest of the scene is not reflected.
related: fresnel, specular-anti-aliasing, glossy-reflections
---
A specular highlight is the reflection of a light source itself. It is cheap, because the renderer knows where each light is and needs no picture of the scene.

The shape of the spot comes from the shading model. Phong and Blinn-Phong are the old models: a cosine raised to a power. GGX is the current standard. It has a bright core and a long soft tail, which matches real materials better.

Roughness sets the size. A smooth surface gives a small, very bright spot. A rough surface spreads the same energy over a wide, dim one.
