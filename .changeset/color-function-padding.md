---
"prettier-plugin-mmd": minor
---

Print a color function such as `rgb()` in a `sequenceDiagram` or in the `style`
of a `venn-beta` without spaces or tabs just inside its parentheses and before
its commas: `rect rgb( 1 ,2,3 )` becomes `rect rgb(1, 2, 3)`. When 0.9.0 began
to print a space after each comma of these colors, it left this other whitespace
as written, so one color still came out in several forms though the diagram is
the same. Now these functions have one form, and one that the formatter does not
read as a color, such as `RGB(1,2,3)`, stays as written.
