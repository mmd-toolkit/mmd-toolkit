---
"prettier-plugin-mmd": patch
---

Keep the statement after an empty `accTitle:` or `accDescr:` as written in `pie`
and `gitGraph` diagrams where a directive inside a directive leaves text that
does not parse: `"a":1` stays instead of becoming `"a": 1`, which mermaid.js
10.9.8 can draw differently.
