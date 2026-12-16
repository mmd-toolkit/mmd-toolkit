---
"prettier-plugin-mmd": patch
---

Keep the whitespace around a `,` that a quoted string holds in a style, where
the drawing depends on it: `classDef k content:'a ,  b'` was printed
`classDef k content: 'a, b'`, which gives the style sheet another string, and is
now printed `classDef k content: 'a ,  b'`. This holds in the `style`,
`classDef`, and `linkStyle` statements of the flowchart, swimlane, agentflow,
block, class, and treemap diagrams for which mermaid.js draws the other form
differently.
