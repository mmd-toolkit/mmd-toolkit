---
"prettier-plugin-mmd": minor
---

Print a comment line that a U+2028 or U+2029 starts on a line of its own where
no statement follows it: `A --> B : x`, U+2028, and `%% c` at the end of a
`state` diagram become two lines. The comment had been kept behind that
character because mermaid.js can read the line after it as a part of the text
before it, but an editor does not show the character. A comment line that a
statement follows stays where it is.
