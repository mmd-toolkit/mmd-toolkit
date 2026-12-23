---
"prettier-plugin-mmd": patch
---

Keep a U+2028 or U+2029 before a `[[fork]]`, `[[join]]`, or `[[choice]]` of a
`stateDiagram`: `state a`, U+2028, and `[[fork]]` was printed with a space,
which turned the state `a` into a fork.
