---
"prettier-plugin-mmd": patch
---

Fix `railroad` formatting that could hide part of a rule or make a diagram
invalid by changing which `;` mermaid.js ignores. For example,
`style::="a#" (*x*;)` keeps `::=` because shortening it to `=` would extend the
comment into the next line.
