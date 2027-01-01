---
"prettier-plugin-mmd": patch
---

In `C4`, `class`, `er`, `gantt`, `journey`, `quadrant`, `requirement`,
`sequence`, `state`, `timeline`, `treeView`, and `xychart` diagrams, remove the
spaces and tabs at the end of the last line of an `accDescr { … }` block where a
comment after U+2028 or U+2029 stands on the line of the `{`: a line `y  `
before the `}` is printed `y`.
