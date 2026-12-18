---
name: Ray reconstruction
aliases: DLSS Ray Reconstruction, DLSS 3.5, Neural denoising, Learned denoiser
summary: A trained network that replaces all the hand-tuned denoisers, and scales the picture up, in one step.
cost: One network run for each frame. It needs a GPU that runs such networks fast.
fails: It is a closed model from one vendor. When it is wrong it invents detail, and no setting fixes that.
related: nrd, svgf, denoising, ghosting
---
Hand-built denoisers follow rules. Share with pixels on the same surface. Trust history for this many frames. The rules are simple, and they fail in known places. A mirror is one. The filter knows the mirror's own surface, which is smooth and all one object. It knows nothing of the things seen in the mirror, so it blurs across their edges.

Ray reconstruction swaps the rules for a network. It was trained on pairs of pictures: a noisy frame, and the same frame drawn with thousands of rays. It learns to go from the first to the second, and it takes in more than a hand-built filter does, such as motion and the raw rays.

A web page cannot run that network. So this demo shows the two ends. The left side is a hand-tuned denoiser on one ray for each pixel. Look at the picture in the mirror ball. The right side is the target that a learned denoiser is trained to reach, drawn here with many more rays.
