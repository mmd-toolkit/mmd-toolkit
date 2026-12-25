---
"prettier-plugin-mmd": patch
---

Fix a U+2028 or U+2029 line separator that a second formatting changed on a line
whose `;` the first one dropped or whose statements it printed on lines of their
own: in a `sequenceDiagram`, `A->>B`, U+2028, and `: foo; C->>D: style x:#f00;`
is now printed `A ->> B: foo` and `C ->> D: style x:#f00;` at once.
