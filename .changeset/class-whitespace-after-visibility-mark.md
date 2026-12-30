---
"prettier-plugin-mmd": patch
---

Keep the whitespace after the visibility mark of a `class` member where
mermaid.js reads it: `+`, a tab, and `(a)`, a method without a name, lost the
tab and the `(`, and a no-break space before an attribute was dropped.
