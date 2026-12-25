---
"prettier-plugin-mmd": minor
---

Print more numbers in their shortest form in `pie`, `xychart`, `treemap`,
`radar`, `sankey`, `venn`, `wardley`, and `quadrantChart` diagrams: `007`
becomes `7`, and `radius: 0010` becomes `radius: 10`. Since 0.6.0 `1.50` had
become `1.5` while such spellings were left as written (in a `quadrantChart`
coordinate because mermaid.js stores it as a text), so one diagram could write a
value as both `7` and `007`. A number of more than 15 digits still stays as
written.
