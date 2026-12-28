---
"prettier-plugin-mmd": minor
---

Format the arguments of a `click` call written over several lines: `call f(1,`,
a line break, and `2)` becomes `call f(1, 2)`, and a comment line between two
arguments is indented. Earlier versions kept such arguments as written so as not
to change what mermaid.js reads, but one call could then be printed in many
forms. mermaid.js trims each argument, so the function gets the same ones, and a
line break inside an argument still stays.
