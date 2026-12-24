---
"prettier-plugin-mmd": minor
---

Drop a `;` that mermaid.js ignores right after the `}` or the `end` that closes
a block, and the only `;` of a `style` or `classDef` line before a `%%` comment
or a directive (not before a directive in an ER diagram):
`classDef c fill:#f00; %%{init: {}}%%` is printed
`classDef c fill: #f00 %%{init: {}}%%`. Earlier versions kept it with its line
as written, because a line break or a moved text could change which `;` of a
line is ignored. A line with one `;` has no other one to ignore, so it is now
printed as without it.
