---
"prettier-plugin-mmd": patch
---

Keep the color function of a sequence `rect` or `box` as written where the CSS
of the diagram selects the `fill` attribute by its value: with
`[fill*="0,   0"]`, `rect rgb(0,   0, 255)` was printed `rect rgb(0, 0, 255)`,
which the selector no longer matched.
