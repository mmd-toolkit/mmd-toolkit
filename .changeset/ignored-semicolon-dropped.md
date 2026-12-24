---
"prettier-plugin-mmd": minor
---

Drop a `;` that mermaid.js ignores right after the `}` or the `end` that closes
a block, and before a directive that follows a `style` or `classDef` statement:
`classDef c fill:#f00; %%{init: {}}%%` is printed
`classDef c fill: #f00 %%{init: {}}%%`. Earlier versions kept the `;` with its
line as written, because a line break or a moved text could change which `;` of
the line is ignored. A line that holds only this `;` has no other one to ignore,
so it is now printed as without the `;`, and a line with two of them still stays
as written.
