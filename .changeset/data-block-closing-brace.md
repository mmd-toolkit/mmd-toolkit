---
"prettier-plugin-mmd": minor
---

Print the `}` of a `@{ ... }` block of several lines on a line of its own also
where it follows the text of the block, so `label: Alpha }` becomes
`label: Alpha` and a line with `}`. Earlier versions left it after every text,
because a line break there can become a part of a literal text, so the blocks of
one diagram ended in two ways. It now stays only after such a text, as in a
block with `|+`.
