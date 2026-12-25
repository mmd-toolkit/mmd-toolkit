---
"prettier-plugin-mmd": minor
---

Print more numbers in their shortest form in `pie`, `xychart`, `treemap`,
`radar`, `sankey`, `venn`, `wardley`, and `quadrantChart` diagrams: `007`
becomes `7`, and `radius: 0010` becomes `radius: 10`. Earlier versions kept
these spellings, because mermaid.js can store a number as its text (since 0.6.0
while `1.50` became `1.5`), so one diagram could write a value in two ways. A
number of more than 15 digits still stays as written.
