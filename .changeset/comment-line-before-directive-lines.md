---
"prettier-plugin-mmd": minor
---

Print a comment line that a U+2028 or U+2029 starts on a line of its own at the
end of a `state`, `block`, `class`, or flowchart diagram, and in the last three
also before an empty line: `A --> B : x`, U+2028, and `%% c` become two lines.
The comment had been kept behind that character because mermaid.js can read the
line after it as a part of the text before it, but an editor does not show the
character. In an ER diagram only the comment after a `classDef` or `style` at
the end of the text moves.
