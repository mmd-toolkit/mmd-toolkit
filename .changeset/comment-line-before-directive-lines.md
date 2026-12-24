---
"prettier-plugin-mmd": minor
---

Print a comment line after U+2028 or U+2029 on a line of its own where an empty
line follows it, or only directive and comment lines to the end of the text:
`b`, U+2028, `%% c`, an empty line, and `d` in a `block` diagram print `b` and
`%% c` on two lines, and so do a node of a flowchart and of a class diagram. The
comment line was kept behind that character because mermaid.js reads the line
after it as going on with the text before it, but an empty line or a directive
goes on with nothing, and an editor shows the character as nothing, so the
comment stood where a reader does not look for one. A comment line that a
statement follows stays where it is.
