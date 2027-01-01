---
"prettier-plugin-mmd": minor
---

Drop a `;` that mermaid.js removes before it reads the diagram, where it stands
before the `{` of an `accDescr { … }` block or ends a line or the text of the
block: `accDescr {style:#x ;}` is printed `accDescr: style:#x`. Earlier versions
kept that `;`, and so the braces, because removing a `;` can make mermaid.js
remove another one instead; it is now dropped where the block reads the same
without it.
