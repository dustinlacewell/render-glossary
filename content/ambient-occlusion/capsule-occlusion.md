---
name: Capsule occlusion
aliases: Capsule shadows, Capsule AO
summary: A character is replaced by a few capsules, and the sky light they block is worked out by formula.
cost: One short formula for each capsule near the pixel.
fails: The shadow has the shape of the capsules, not of the character.
related: ambient-occlusion, distance-field-ambient-occlusion
---
A character standing in ambient light needs a soft dark patch under its feet, or it seems to float. Screen-space methods give a patch that is too small and flickers as the character moves.

A capsule is a simple shape. How much of a wide cone of light it blocks has a closed formula. So the engine fits a dozen capsules to the character's bones. For each pixel it aims a cone at the brightest part of the sky and tests it against each capsule.

The result is soft and stable, and it works where the character is lit only by sky or bounced light. The figure here is drawn as its capsules so you can see them.
