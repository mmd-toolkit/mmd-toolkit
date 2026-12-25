---
"prettier-plugin-mmd": patch
---

Fix `flowchart` and `swimlane` lines where printing a space in place of a U+2028
or U+2029 changed a label or a subgraph's title or id: in `B["style"];`, U+2028,
`C[":#x;"]`, the label `:#x;` became `:#x`, and the character now stays.
