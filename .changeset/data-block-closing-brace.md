---
"prettier-plugin-mmd": minor
---

Print the `}` of a `@{ ... }` block of several lines on its own line also where
it follows the text, as in `label: Alpha }`, and indent each such block of a
statement that holds several. Earlier versions left them as written because
moving a line can change a literal text, so the blocks of one diagram looked
different. They still stay after such a text, as with `|+`, and where blocks
touch each other.
