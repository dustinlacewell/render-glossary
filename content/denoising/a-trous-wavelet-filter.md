---
name: À-trous wavelet filter
aliases: A-trous filter, Edge-avoiding à-trous wavelet transform, EAW filter, With-holes filter
summary: A wide blur done as a few small passes. Each pass reads 25 pixels, spaced twice as far apart as the pass before.
cost: About 25 reads for each pass and five passes, in place of thousands of reads for one wide blur.
fails: The gaps between the pixels it reads can show as a faint grid, most of all where the light changes fast.
related: spatial-filtering, svgf, variance-estimation, denoising
---
One ray for each pixel needs a blur about 60 pixels wide to look clean. Done in one pass, that is some 4000 reads for every pixel. No game can pay that.

"À trous" is French for "with holes". The filter is a small 5 by 5 blur, run several times. The first pass reads pixels next to each other. The second reads every second pixel. The third reads every fourth. Each pass works on the result of the one before, so the holes are filled by what the earlier passes already mixed. Five passes reach 65 pixels across and cost 125 reads.

Raise the slider one step at a time and watch the noise go from fine grain to nothing. The other view shows which pixels one pixel reads in each step, drawn large.
