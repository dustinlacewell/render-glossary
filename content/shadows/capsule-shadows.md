---
name: Capsule shadows
aliases: Capsule soft shadows
summary: A character is replaced by a few capsules, and their shadow is worked out by formula.
cost: One short formula for each capsule near the pixel.
fails: The shadow has the shape of the capsules, so fingers, hair and clothes are missing.
related: capsule-occlusion, distance-field-shadows, soft-shadows
---
A shadow map for every character and every light costs a lot. For lights that matter less, engines cheat.

They fit a dozen capsules to the character's skeleton. How much light gets past a capsule has a closed formula: find the closest approach between the line to the light and the capsule's axis, and compare it with the capsule's radius. The result is soft, and it gets softer the longer the shadow is.

The figure here is drawn as its capsules, so both sides have the same shape. The left side is a traced ray. The right side is the formula.
