---
"prettier-plugin-mmd": patch
---

Fix more U+2028 and U+2029 line separators that only a second formatting
changed, on a line that loses a `;` or is split into statements: in a
`sequenceDiagram`, `A->>B`, U+2028, and `: foo; C->>D: style x:#f00;` is now
printed `A ->> B: foo` and `C ->> D: style x:#f00;` at once.
