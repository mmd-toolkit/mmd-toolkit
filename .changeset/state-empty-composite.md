---
"prettier-plugin-mmd": patch
---

Fix `stateDiagram` output that mermaid.js rejects for an empty composite state
with a comment or a directive before its `{`: `state X %% c`, a line of only
spaces, and `{}` were printed with an empty line, and are now printed without
it.
