---
"prettier-plugin-mmd": minor
---

Print a U+2028 or U+2029 as a space or a line break in more places where
mermaid.js reads the same: `flowchart`, U+2028, and `LR` becomes `flowchart LR`,
and `A --> B : x`, U+2028, and `%% c` becomes two lines. Earlier versions kept
the character because mermaid.js does not read it as whitespace everywhere, but
an editor does not show it. It still stays before an arrow and where a space
could change the drawing.
