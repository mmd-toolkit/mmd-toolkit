---
"prettier-plugin-mmd": patch
---

Fix an ER attribute block that formatting made mermaid.js reject: in `A {`,
U+2028, `int id "direction LR;"`, U+2028, and `}`, the attribute is now printed
on a line of its own instead of on the line of the `{`.
