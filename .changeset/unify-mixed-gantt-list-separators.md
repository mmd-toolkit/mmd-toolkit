---
"prettier-plugin-mmd": minor
---

Print the items of a `gantt` `includes` or `excludes` list with one space
between them: `excludes weekends, 2024-01-01` becomes
`excludes weekends 2024-01-01`. Until now a list kept its commas, each with one
space after it, since the printer only set the whitespace of a list, so one list
was printed in different forms by how it was written. Commas are now left out as
they are read like spaces, and stay on a line that holds `style`, such as
`excludes style:x,y`.
