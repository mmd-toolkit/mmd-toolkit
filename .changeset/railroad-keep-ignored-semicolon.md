---
"prettier-plugin-mmd": patch
---

Fix `railroad` formatting that could hide part of a rule or make a diagram
invalid by changing which `;` mermaid.js ignores: in `style::="a#" (*x*;)`
followed by the line `"z" (*end*);`, `::=` now stays, since printing `=` would
extend the comment into the next line.
