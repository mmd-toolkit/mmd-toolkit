---
"prettier-plugin-mmd": patch
---

Keep a color as written where the CSS of the diagram compares by value an
attribute that holds it, in the styles of a diagram such as `flowchart` or
`venn-beta` and in a sequence `rect` or `box`: with `[stroke="#ABC"]`,
`style A stroke: #ABC` no longer becomes `style A stroke: #abc`. To give each
color one spelling, 0.9.0 began to print hexadecimal colors in lower case with a
space after each comma of a color function, and 0.11.0 to drop the spaces inside
its parentheses, but each change could stop such a selector from matching.
Colors are still printed that way where no selector compares an attribute that
holds them.
