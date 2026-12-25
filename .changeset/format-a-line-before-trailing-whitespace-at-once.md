---
"prettier-plugin-mmd": patch
---

Format a `mindmap` or `kanban` line that ends in whitespace other than spaces
and tabs, such as a no-break space or a U+2028, in one pass: `a (x)` followed by
one in a `mindmap` is printed `a(x)` at once, not only when formatted again.
