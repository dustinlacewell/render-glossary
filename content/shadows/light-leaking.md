---
name: Light leaking
aliases: Light bleeding, Shadow leaks
summary: Light that shows up where a wall should block it, most often along the foot of a thin wall.
cost: Nothing. It is a fault.
fails: Thin walls, a large shadow bias, and blurred shadow maps.
related: shadow-bias, peter-panning, variance-shadow-maps
---
A wall blocks the sun, so the ground behind it is dark. With a shadow map, that depends on the test being strict enough.

A [[shadow-bias]] makes the test forgiving by some distance. If that distance is more than the wall is thick, a point just behind the wall passes the test: to the shadow map, it is close enough to the lit face to count as lit. A strip of sunlight appears along the foot of the wall, on its shaded side.

The wall here is four centimetres thick. The left side uses a bias of thirty. The same word is used for light that bleeds through [[variance-shadow-maps]] and for bounced light that passes through walls.
