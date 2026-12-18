---
name: Sky light
aliases: Skylight, Sky lighting, Environment light
summary: Light from the whole dome of the sky, as opposed to the sun.
cost: Cheap as one flat colour. Costly when each point must find out how much sky it can see.
fails: As a flat colour it lights the inside of a porch as much as open ground.
related: ambient-occlusion, indirect-lighting, global-illumination, spherical-harmonics, bent-normals
---
The sun is one light. The sky is another: a dome that sends soft light from every upward direction. On an overcast day it is the only light.

The cheap form is one colour added to everything. That is the left side. Every surface is lit the same, so shapes go flat.

The right side asks, for each point, how much of the sky it can see and which part. The ground under the porch roof sees only a strip of sky near the horizon, so it is dark. The ball has a soft shadow under it. [[ambient-occlusion]] is a cheap stand-in for this.

Change the sky. At dusk the light from the horizon is orange and the light from above is blue. Each surface takes the colour of the part of the sky it faces.
