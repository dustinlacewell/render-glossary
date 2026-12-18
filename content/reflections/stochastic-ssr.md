---
name: Stochastic SSR
aliases: SSSR, Stochastic screen-space reflections
summary: Screen-space reflections with one random ray per pixel, averaged into glossy reflections.
cost: One screen ray per pixel, plus spatial and temporal filters.
fails: It has the same blind spots as SSR, and it ghosts when the filters lack history.
related: screen-space-reflections, glossy-reflections, hi-z-ssr
---
Plain [[screen-space-reflections]] fire the exact mirror ray, so every surface looks polished. Stochastic SSR picks a random direction inside the reflection lobe instead. A rough surface spreads its rays wide. A smooth one keeps them tight.

One ray per pixel is noisy. The renderer cleans it up by reusing rays from neighbouring pixels and by averaging with earlier frames.

The result has correct contact sharpening: reflections are crisp near the surface and blur with distance. Turn averaging off to see one frame of rays.
