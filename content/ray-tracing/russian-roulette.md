---
name: Russian roulette
aliases: RR, Path termination
summary: End a path by chance when it carries little light. Scale up the ones that live, so the average holds.
cost: It saves work. Paths in dark places end soon, and paths in bright places go on.
fails: It adds some noise. A chance to live that is set too low makes fireflies.
related: path-tracing, fireflies, samples-per-pixel, multi-bounce-lighting
---
A path has to end somewhere. The plain way is a fixed count, such as three bounces. That cuts off real light. The room comes out darker than it should be, most of all in corners that only bounced light gets to.

Russian roulette gives no fixed end. After each bounce the path rolls a die. A path that carries little light, since it has met dark surfaces, will most likely end. A path that lives is scaled up by one over its chance to live. On average nothing is lost, so the picture is as bright as it should be.

The left side stops at a fixed count. Set it low and the room is too dark. The right side uses roulette and has the true brightness. The other view shows path lengths. With roulette they differ from pixel to pixel, and most are short.
