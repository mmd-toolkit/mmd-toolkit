---
"prettier-plugin-mmd": minor
---

In a `style` or `classDef` line, drop the `;` that mermaid.js ignores right
before a U+2028 or a U+2029: `style A fill:#f00;` U+2028 is printed as the same
line without the `;` is. Earlier versions kept the whole line as written there,
because a `;` that is dropped can change which other `;` mermaid.js ignores, so
the line also kept a `;` whose removal changes nothing. The `;` now stays only
where the figure needs it, such as before a comment line.
