---
"prettier-plugin-mmd": minor
---

Leave out U+2028 and U+2029 before the `{`, the `<<`, or the generic `~` that
follows a name in a `classDiagram`: `class A`, U+2028, and `~T~` is now printed
`class A~T~`.
