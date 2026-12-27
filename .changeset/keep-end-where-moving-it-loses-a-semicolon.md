---
"prettier-plugin-mmd": patch
---

Fix a `sequenceDiagram` block where moving `end` to its own line lost the `;` of
a value: `accDescr {style:#x;} end;` in a `loop` is now kept on one line.
