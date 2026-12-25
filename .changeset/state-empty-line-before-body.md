---
"prettier-plugin-mmd": patch
---

Fix a composite state with a line of only spaces before its `{`, which was
printed with an empty line there that mermaid.js rejects: `state X "" %% c`, a
line of spaces, and `{` are now printed with no line between them.
