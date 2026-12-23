---
"prettier-plugin-mmd": patch
---

Print titles, accessibility lines, and other texts that hold a `;` which
mermaid.js ignores as the same text without that `;`, also where text follows
the `;`. For example, `title a   b style:#x;   c` in a pie chart, which was kept
as written, is printed `title a b style:#x; c`.
