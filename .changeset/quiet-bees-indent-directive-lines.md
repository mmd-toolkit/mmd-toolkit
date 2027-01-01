---
"prettier-plugin-mmd": patch
---

Fix formatting with `tabWidth: 0` that made mermaid.js reject a `stateDiagram`
or a `requirementDiagram`: a line of directives before the `{` of a composite
state, or inside a `class` statement, now keeps one space, so `%%{x}%%` between
the lines `class a` and `c` is printed ` %%{x}%%`.
