---
"prettier-plugin-mmd": patch
---

Fix `flowchart` and `swimlane` lines where printing a space in place of a U+2028
or U+2029 changed a label or a subgraph's title or id: in `B["style"];`, U+2028,
`C[":#x;"]`, the label `:#x;` became `:#x`, and the character now stays. A link
label beside U+2028, as in `A --`, U+2028, `a --> B;style A fill:#f00;`, is now
printed in its final form by one formatting.
