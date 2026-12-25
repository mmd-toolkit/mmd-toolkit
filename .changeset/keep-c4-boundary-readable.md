---
"prettier-plugin-mmd": patch
---

Fix a C4 boundary with a U+2028 between `{` and a comment that another comment
or an empty line follows: formatting made text that mermaid.js rejects, and now
prints a line break there.
