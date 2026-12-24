---
"prettier-plugin-mmd": patch
---

Keep the `{` of a C4 boundary on its own line when a comment follows it, and
that of a state when a comment touches it: `Boundary(b, "B")` with `{ %% c` on
the next line was printed on one line, which mermaid.js rejects.
