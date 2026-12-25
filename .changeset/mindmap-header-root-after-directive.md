---
"prettier-plugin-mmd": patch
---

Fix a mindmap root on the header line with a `;`, a directive, or a comment line
after a line separator, so that formatting again no longer indents the nodes
below it further or leaves text that mermaid.js rejects: `mindmap r;` with a
node below is now printed as `mindmap` and `r;` on a line of its own.
