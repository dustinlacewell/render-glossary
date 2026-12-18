---
name: Miss shader
aliases: Miss program
summary: The program that runs when a ray meets nothing. It most often returns the sky.
cost: Almost none. A sky lookup, or a single colour.
fails: If it returns black, every reflection of the sky is black and the whole scene loses its fill light.
related: ray-generation-shader, closest-hit-shader, sky-light, environment-mapping
---
Many rays leave the scene. A ray up from the floor, a reflection off the top of a ball, a shadow ray that gets to the sun. For each of these the GPU calls the miss shader.

For a shadow ray the miss shader has one job: it says the light is not blocked. For all other rays it gives the colour of what lies beyond the scene, which is the sky. That matters more than it sounds. In an outdoor scene most of the soft light comes from rays that miss.

On the left the miss shader returns black. The mirror ball shows a black sky, and the shadows are pure black, since no light comes from above. On the right it returns the sky.
