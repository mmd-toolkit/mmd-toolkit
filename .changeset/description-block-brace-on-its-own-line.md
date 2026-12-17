---
"prettier-plugin-mmd": minor
---

Print the lines of an `accDescr { … }` block one level inside its `{`, and the
`}` at the level of the `{`, where the `{` stands on a line of its own after a
comment or a directive: `accDescr`, `%% c`, `{`, `a`, and `}` print `a` one
level deeper than `{`, with `}` under it. Since 0.3.0, the lines stood at the
level of the `{` and the `}` one level to its left, so the closing line did not
stand under the line that opens the block, as it does for every other block. The
`{` now stands at the level of the comment or the directive before it in every
diagram type, where cynefin, packet, pie, treeview, and seven other types
printed it at the level of `accDescr`.
