---
"prettier-plugin-mmd": minor
---

Print the `}` of a `@{ ... }` block of several lines on its own line also where
it follows the text, as in `label: Alpha }`, and indent each such block of a
statement that holds several. Earlier versions left the `}` there because a line
break can change a literal text, and left such statements as written because the
second block starts on a line that the first one moves, so the blocks of one
diagram looked different. They still stay after such a text, as with `|+`, and
where blocks touch each other.
