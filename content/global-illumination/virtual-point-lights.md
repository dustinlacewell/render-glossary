---
name: Virtual point lights
aliases: VPL, Instant radiosity, Many-lights
summary: Bounced light is stood in for by many small lamps placed where the real light lands.
cost: One shadow test per lamp per pixel. A smooth result needs hundreds of lamps.
fails: With few lamps, each one shows as its own patch of light with its own shadow. A lamp close to a surface burns a bright spot.
related: reflective-shadow-maps, restir-gi, radiosity, global-illumination
---
A renderer that can draw point lights with shadows can already draw bounced light. It only needs the right point lights.

Send rays out from the real lamp. Where a ray lands, place a small lamp with the colour of that surface. Now light the scene with all the small lamps. Their light is the first bounce.

The dots show the lamps. With 4 of them you can count the shadows that each one casts. With 64 the shadows merge into something close to soft bounced light.

A lamp that sits on a wall would light the wall next to it far too strongly. So its strength is cut off below a set distance. That cut loses some light in corners.
