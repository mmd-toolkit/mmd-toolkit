---
"prettier-plugin-mmd": patch
---

Fix a mindmap root written on the header line with a `;` or after a directive,
as in `mindmap r;`: it is now printed on a line of its own, so that formatting
again no longer indents the nodes below it further or leaves text that
mermaid.js rejects.
