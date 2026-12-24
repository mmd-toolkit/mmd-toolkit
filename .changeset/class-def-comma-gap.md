---
"prettier-plugin-mmd": patch
---

Keep the whitespace beside the commas of a `classDef` of a `class` diagram and
of a `style` of a `state` diagram that mermaid.js 10.9.8 draws as text, such as
`classDef k fill:rgb(1 ,  2,3)`, and the case of its colors. Version 0.6.0 began
to print no space before a `,` and one after it, and those spaces showed in the
drawing. A line with two or more `:`, as in `fill:red,stroke:blue`, still gets
one space after the `,`.
