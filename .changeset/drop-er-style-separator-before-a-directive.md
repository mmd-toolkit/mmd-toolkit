---
"prettier-plugin-mmd": minor
---

Leave out a U+2028 or U+2029 between the last style of an `erDiagram` `classDef`
or `style` and a directive that touches it and ends the line: `fill:red`,
U+2028, `%%{x}%%` becomes `fill: red%%{x}%%`. Earlier versions kept the
character because mermaid.js reads it as a part of the style, which left one
that an editor may not show. mermaid.js draws the same without it, and it stays
in the `style` of an entity with attributes, where the drawing holds it.
