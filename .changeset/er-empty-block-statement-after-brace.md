---
"prettier-plugin-mmd": patch
---

Keep an empty attribute block of an `erDiagram` over two lines where `{}` would
change a name: `A["style:#x"] {`, a line break, and `} B["a;b"]` was printed on
one line, where mermaid.js reads the alias `a;b` as `ab`.
