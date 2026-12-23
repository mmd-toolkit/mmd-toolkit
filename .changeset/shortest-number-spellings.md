---
"prettier-plugin-mmd": minor
---

Print the zeros at the start of a number, a `-0`, a zero exponent, and a `.` at
the end of a treemap value in the shortest form in `pie`, `xychart`, `treemap`,
`radar`, `sankey`, and the sizes of `venn`, and leave out the zeros at the start
of the coordinates of `wardley`: `007` becomes `7`, `-0` becomes `0`, `1e0`
becomes `1`, and `3.` becomes `3`. Since 0.6.0 these spellings had been left as
written while `1.50` became `1.5`, so a diagram could write one value as both
`7` and `007`. A number of more than 15 digits, whose value could change when
rewritten, still stays as written.
