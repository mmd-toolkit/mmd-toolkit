---
"prettier-plugin-mmd": minor
---

Print one space before a `%%{...}%%` directive that ends a line in every diagram
type, also where it touches the text before it: `classDiagram%%{wrap}%%` becomes
`classDiagram %%{wrap}%%`. Version 0.11.0 began to print this space in some
diagram types only, so the same line was printed with or without it depending on
the diagram type. Now every diagram type has it, and the directive still touches
where the space would change the diagram, as after the name of a `section` in a
`gantt` chart.
