---
"prettier-plugin-mmd": minor
---

Format an `erDiagram` attribute with a comment line after a U+2028 or a U+2029
that its type or name holds: `int`, U+2028, `%% c`, and ` a` keep their three
lines, and `a` is indented one level inside the attribute. Earlier versions kept
the whole attribute as written because mermaid.js reads the lines around such a
comment line as one, which left the later parts at any column. The character and
the line breaks still stay, so mermaid.js reads the same type and name.
