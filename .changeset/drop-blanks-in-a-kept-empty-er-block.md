---
"prettier-plugin-mmd": minor
---

Drop a no-break space or another blank between the braces of an empty attribute
block of an `erDiagram` that stays over two lines, such as `B` in
`"style:#x"; B {` followed by the line `} A["x;y"]`. The block was kept as
written there, which left an invisible character that mermaid.js skips. A U+2028
or a U+2029 between the braces still stays.
