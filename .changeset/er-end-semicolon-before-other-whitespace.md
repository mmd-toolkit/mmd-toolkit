---
"prettier-plugin-mmd": patch
---

Fix the formatting of an `erDiagram` subgraph `end;` followed by a no-break
space or other whitespace than spaces and tabs: the `end` moved to a new line
with its `;`, which mermaid.js rejects.
