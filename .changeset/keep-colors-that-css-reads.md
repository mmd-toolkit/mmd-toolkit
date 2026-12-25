---
"prettier-plugin-mmd": patch
---

Keep the colors of a sequence `rect` or `box` and of a Venn `style` as written
where the CSS of the diagram compares their attribute by value: with
`[stroke="#ABC"]`, `style A stroke: #ABC` no longer becomes
`style A stroke: #abc`. To give each color one spelling, 0.9.0 began to print
hexadecimal colors in lower case with a space after each comma of a color
function, and 0.11.0 to drop the spaces inside its parentheses, but each change
could stop such a selector from matching. Colors are still printed that way
where no selector compares `fill`, for `rect` and `box`, or `stroke`, for Venn.
