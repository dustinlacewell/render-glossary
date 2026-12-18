---
name: Shadow atlas
aliases: Shadow map atlas
summary: One large texture that holds the shadow maps of many lights, side by side.
cost: No more than the maps would cost alone. It saves texture switches and makes budgets simple.
fails: A light that needs more texels takes them from the others.
related: shadow-mapping, omnidirectional-shadows, shadow-caching
---
A scene with twenty shadow-casting lights needs twenty shadow maps. Twenty separate textures are awkward to bind and to budget.

An atlas is one big texture cut into tiles. Each light gets a tile. The shader is told which tile is whose, and offsets its lookup.

The engine decides the tile sizes each frame. A light near the camera gets a large tile. A far one gets a small tile, or loses its shadow. The yard here has four lamps. **The atlas** view shows their four maps in one texture.
