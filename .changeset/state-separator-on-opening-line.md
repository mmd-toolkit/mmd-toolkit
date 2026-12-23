---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 on the line that opens a composite state of a
`stateDiagram`. The line `state a b`, U+2028, and `: x {` was printed with a
space instead, which mermaid.js rejects.
