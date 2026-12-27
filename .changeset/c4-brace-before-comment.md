---
"prettier-plugin-mmd": patch
---

Stop printing a `C4` boundary that mermaid.js rejects where a comment follows
its `{`: `accDescr {} { %% c` after `Boundary(b,"B")` was printed as
`Boundary(b, "B") accDescr {} { %% c` and is now kept on its own line.
