---
name: GTAO
aliases: Ground-truth ambient occlusion, XeGTAO
summary: Horizon-based ambient occlusion with an exact integral, so it matches traced rays for whatever is on screen.
cost: Close to HBAO: a few slices times a few depth reads per pixel.
fails: The same blind spots as all screen-space methods. It is exact only for what the camera sees.
related: hbao, ray-traced-ambient-occlusion, multi-bounce-ambient-occlusion, bent-normals
---
HBAO finds horizons and then turns them into a number with a rough formula. GTAO keeps the horizon search and replaces the formula with the exact one.

It cuts the hemisphere into slices through the view direction. In each slice it finds the horizon on both sides. The sky left between those two horizons is then integrated in closed form, with the cosine weighting that real sky light has.

The left side of the picture is traced rays. The right side is GTAO. They agree wherever the occluder is on screen. Most current engines use GTAO or something built on it.
