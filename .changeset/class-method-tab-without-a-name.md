---
"prettier-plugin-mmd": patch
---

Keep the `(` of a `class` method that has no name and a tab after its visibility
mark: `+`, a tab, and `(a)` lost the tab and the `(`, and mermaid.js rejected
the output.
