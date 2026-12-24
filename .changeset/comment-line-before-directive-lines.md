---
"prettier-plugin-mmd": minor
---

Print a comment line that a U+2028 or U+2029 starts on a line of its own where
an empty line follows it or no statement comes after it: `A --> B : x`, U+2028,
and `%% c` at the end of a `state` diagram become two lines. The comment had
been kept behind that character because mermaid.js can read the line after it as
a part of the text before it, but an editor does not show the character. In an
ER diagram only the comment after a `classDef` or `style` at the end of the text
moves.
