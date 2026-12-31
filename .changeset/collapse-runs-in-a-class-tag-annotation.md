---
"prettier-plugin-mmd": minor
---

Print a run of spaces and tabs in an annotation after the `:` of a
`classDiagram` class name that mermaid.js reads as an HTML tag as one space:
`A : <<x   y>>` becomes `A : <<x y>>`. Earlier versions kept the runs of every
annotation, since mermaid.js draws them where it draws the annotation as text,
so the runs of a tag, which are never drawn, stayed too. An annotation that is
drawn as text, such as `A : << x   y >>`, still keeps them.
