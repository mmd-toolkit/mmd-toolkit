---
"prettier-plugin-mmd": minor
---

Drop a `;` that mermaid.js ignores after the `}` or the `end` of a block, and,
except in an ER diagram, in a `style` or `classDef` line before a comment, a
directive, or a U+2028: `classDef c fill:#f00; %%{init: {}}%%` becomes
`classDef c fill: #f00 %%{init: {}}%%`. Earlier versions kept it with its line
because a change of the line can change which `;` is ignored. It now stays only
where the drawing needs it.
