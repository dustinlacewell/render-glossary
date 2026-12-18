---
name: Ghosting
aliases: Temporal ghosting, Trails, Smearing, Temporal lag
summary: A faded copy of something that has moved or changed, left behind because old frames are still in the blend.
cost: It is a fault, not a feature. The fixes cost a short second history or a tighter test.
fails: Each fix lets some noise back in. Less ghosting means more noise.
related: temporal-accumulation, history-rejection, a-svgf, disocclusion, boiling
---
A long history makes a clean picture and a slow one. Whatever a pixel showed half a second ago is still in the blend. [[history-rejection]] catches the plain cases, where the surface itself has changed. It misses the case where the surface is the same and the light on it is not.

A shadow is that case. The floor stays where it is. The shadow slides across it. Every check on the floor passes, so the old shadow stays in the blend and fades slowly. The shadow you see is a smear with a long tail.

One fix is to keep a second, short history. It is noisy, but never far behind. The long history is then held inside the range of the short one. Where they agree, nothing changes. Where the long one has fallen behind, it is pulled back.

The lamp swings here, so every shadow moves. The light is shown alone, on plain surfaces. On the left the shadows trail. On the right they are held to what the last few frames show. Make the history longer and the trails grow.
