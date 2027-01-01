---
"prettier-plugin-mmd": patch
---

Keep a diagram as written where formatting would make mermaid.js read a
directive that it skipped, such as where a `]` on a line of its own would move
up to a line that holds `%%}%%`. Before, such a formatting could change the
theme.
