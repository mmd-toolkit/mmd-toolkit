---
"prettier-plugin-mmd": patch
---

Keep the color function of a sequence `rect` or `box`, and of a Venn `style`
that the hand-drawn look writes into `stroke`, as written where the CSS of the
diagram selects that attribute by its value, also in a diagram that sets no
look. With `[fill*="0,   0"]`, `rect rgb(0,   0, 255)` was printed
`rect rgb(0, 0, 255)`, which the selector no longer matched.
