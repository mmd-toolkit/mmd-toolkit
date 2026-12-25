---
"prettier-plugin-mmd": patch
---

Keep colors that CSS selects by value in `sequenceDiagram` and `venn-beta`, so
with `[stroke="#ABC"]`, `style A stroke: #ABC` no longer becomes
`style A stroke: #abc`. Version 0.9.0 began to print hexadecimal colors in lower
case and add spaces after commas in color functions to give each color one
spelling, but either change could stop a selector from matching. A selector
comparing `fill` now preserves all `rect` and `box` colors, and one comparing
`stroke` preserves `stroke` and `fill` in every Venn `style`.
