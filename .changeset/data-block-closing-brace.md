---
"prettier-plugin-mmd": minor
---

Print the `}` of a `@{ ... }` block of several lines on a line of its own also
where it follows the text of the block, as in `label: Alpha }`. Earlier versions
left it there because a line break can become a part of a literal text, so the
blocks of one diagram ended in two ways. It stays only after such a text, as in
a block with `|+`.
