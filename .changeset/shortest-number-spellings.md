---
"prettier-plugin-mmd": minor
---

Print more numbers in their shortest form in `pie`, `xychart`, `treemap`,
`radar`, `sankey`, `venn`, and `wardley`: `007` becomes `7`, `-0` becomes `0`,
`1e0` becomes `1`, and `3.` becomes `3`. Since 0.6.0 these spellings had been
left as written while `1.50` became `1.5`, so one diagram could write a value as
both `7` and `007`. A number of more than 15 digits still stays as written.
