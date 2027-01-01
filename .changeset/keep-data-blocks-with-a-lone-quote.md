---
"prettier-plugin-mmd": patch
---

Fix formatting of a long one-line `@{ ... }` block with a `"` inside an unquoted
value, such as `label: 6" rod, note: 4" bolt`: it was split into lines that
mermaid.js rejects, and now stays on one line.
