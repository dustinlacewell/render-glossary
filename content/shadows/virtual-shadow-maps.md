---
name: Virtual shadow maps
aliases: VSM, Shadow clipmaps
summary: One huge shadow map split into pages. Only the pages that some pixel needs are drawn and kept.
cost: Bookkeeping each frame to find the needed pages, then drawing only those.
fails: Many moving objects or lights, which force many pages to be drawn again.
related: cascaded-shadow-maps, shadow-caching, shadow-mapping
---
The ideal shadow map has one texel for each pixel on screen. For a large world that would take a map tens of thousands of texels across, which no card can store.

A virtual shadow map is that size on paper only. It is divided into pages, and it comes in several levels of detail. Each frame the renderer finds which pages, at which level, the visible pixels fall on. Only those pages get memory and get drawn.

Shadows are then sharp at every distance, and the cost follows the screen and not the world. Unreal Engine 5 uses this for its main shadows. The **Pages** view shows the page grid and the level each pixel picked.
