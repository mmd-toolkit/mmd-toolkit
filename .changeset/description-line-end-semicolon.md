---
"prettier-plugin-mmd": minor
---

Drop a `;` that mermaid.js removes before it reads the diagram, where it stands
before the `{` of an `accDescr { … }` block or ends a line or the text of the
block, and print a one-line block that ends with such a `;` in the form with the
colon where that reads the same: `accDescr { a style:#x; }` is printed
`accDescr: a style:#x`. Earlier versions kept that `;`, and so the braces,
because removing a `;` can make mermaid.js remove another one instead; it is now
dropped where the block reads the same without it.
