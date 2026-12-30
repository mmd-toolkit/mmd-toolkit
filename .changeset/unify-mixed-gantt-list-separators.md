---
"prettier-plugin-mmd": minor
---

Print the items of a `gantt` `includes` or `excludes` list with one space
between them: `excludes weekends, 2024-01-01` becomes
`excludes weekends 2024-01-01`, and `includes ,a,` becomes `includes a`. Until
now a list kept its commas, each with one space after it, since the printer only
set the whitespace of a list, so one list was printed in different forms by how
it was written. Commas are now left out as they are read like spaces, and stay
where leaving one out could join two items, on a line that holds a `;` or is
printed as written, such as `excludes classDef:a,b#t: 2024-01-05, 1d;`.
