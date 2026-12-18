---
name: Multi-bounce reflections
aliases: Recursive reflections, Reflections in reflections
summary: A reflection that shows other reflections, by following the ray through more than one mirror.
cost: Each bounce costs about as much as the first.
fails: Past the bounce limit, a mirror inside a mirror shows only the fallback.
related: ray-traced-reflections
---
With one bounce, a mirror seen in another mirror looks empty: the second surface gets no traced reflection of its own. Each extra bounce follows the ray one surface further.

Every bounce costs about as much as the first. Engines expose a bounce count and most games ship with one. Past the limit, the last hit usually falls back to a [[reflection-probes|reflection probe]].

The picture looks into one of two facing mirrors. The left side stops after one bounce: past that, the mirror shows only sky.
