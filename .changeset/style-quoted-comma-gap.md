---
"prettier-plugin-mmd": patch
---

Keep the whitespace around a `,` that a quoted string holds in the `style` of
`flowchart` and `block` diagrams, in the `classDef` of `flowchart`, `swimlane`,
`agentflow`, and `class` diagrams, and in a `linkStyle`: in a `flowchart`,
`classDef k content:'a ,  b'` was printed `classDef k content: 'a, b'` and is
now printed `classDef k content: 'a ,  b'`. Version 0.6.0 began to print one
space after each `,` of a style, so that styles look the same in every diagram
type, but that also rewrote the strings that you had quoted, so that CSS read
another string than yours. Those strings are left as written again, and the `,`
between two styles still gets its space.
