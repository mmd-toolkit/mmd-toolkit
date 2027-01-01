---
"prettier-plugin-mmd": minor
---

Print a `;` that mermaid.js ignores and that stays between the text of a
`mindmap` node and its shape touching the text: `style:#a;b ;[x]` is now printed
`style:#a;b;[x]`. 0.10.0 began to keep such a `;` again, together with the
whitespace before it, since removing the `;` can change what mermaid.js reads,
which left a space in the middle of the node. The `;` still stays, and only the
whitespace, which does not show in the drawing, is removed.
