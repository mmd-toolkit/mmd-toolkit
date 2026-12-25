---
"prettier-plugin-mmd": patch
---

Keep `%%` touching the `:` of a `state` description or transition label that is
outside every `{ }` block: `A :%% c` was printed `A: %% c`, which mermaid.js
10.9.8 and 11.7.0 draw differently, and is now printed `A:%% c`.
