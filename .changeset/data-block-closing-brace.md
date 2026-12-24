---
"prettier-plugin-mmd": minor
---

Print the `}` of a `@{ ... }` block of several lines on a line of its own also
where it follows the text of the block, so `label: Alpha }` becomes
`label: Alpha` and a line with `}`. Earlier versions left it after the text, and
kept the blocks of a statement that holds several as written, because blocks
that touch each other are read as one text, so the blocks of one diagram were
indented in different ways. Now each block of a statement is formatted, except
blocks that touch each other.
