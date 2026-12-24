---
"prettier-plugin-mmd": minor
---

Print the `}` of a `@{ ... }` block of several lines on a line of its own also
where it follows the text of the block, so `label: Alpha }` becomes
`label: Alpha` and a line with `}`. Since 0.5.0 it had stayed after the text,
and a statement with several blocks, or with a block on a line after `-->`, kept
its blocks as written, so the blocks of one diagram were indented in different
ways. Now each block of a statement is formatted, except blocks that touch each
other.
