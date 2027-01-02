---
"prettier-plugin-mmd": patch
---

Format a `C4` line in one pass where a U+2028 or U+2029 stands before a comment
line, or after a `;` that mermaid.js ignores: `Person(a,"style:#x");` followed
by U+2028 is now printed `Person(a, "style:#x");` the first time, not only when
formatted again.
