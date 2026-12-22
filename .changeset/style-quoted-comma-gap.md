---
"prettier-plugin-mmd": patch
---

Keep the whitespace around a `,` that a quoted string holds in the `style` of
`flowchart` and `block` diagrams, in the `classDef` of `flowchart`, `swimlane`,
`agentflow`, and `class` diagrams, and in a `linkStyle`:
`classDef k content:'a ,  b'` was printed `classDef k content: 'a, b'`, which
gives the style sheet another string, and is now printed
`classDef k content: 'a ,  b'`.
