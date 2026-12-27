---
"prettier-plugin-mmd": patch
---

Print an `erDiagram` attribute block after an entity name such as `1A` as a
block also when its `}` follows an attribute on the same line: `1A {` and
`int x }` become `1A {`, `int x`, and `}` on lines of their own.
