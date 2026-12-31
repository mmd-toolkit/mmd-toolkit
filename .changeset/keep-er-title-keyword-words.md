---
"prettier-plugin-mmd": patch
---

Keep the gaps between the names of an `erDiagram` subgraph title where one space
would make mermaid.js read a keyword: `s[zero  or  more]` and `s[1zero]` stay as
written, where formatting gave a text that mermaid.js rejects.
