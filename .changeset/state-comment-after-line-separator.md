---
"prettier-plugin-mmd": minor
---

Print a comment line that a U+2028 or U+2029 starts at the end of a `state`
diagram on a line of its own: `A --> B : x`, U+2028, and `%% c` become
`A --> B : x` and, on the next line, `%% c`. Such a line was kept as written
because mermaid.js can read the character in a state line otherwise than a
space, but an editor shows it as nothing or as a line break, so the comment
stood where a reader does not look for one. A line that holds the character
elsewhere, such as in a description, stays as written.
