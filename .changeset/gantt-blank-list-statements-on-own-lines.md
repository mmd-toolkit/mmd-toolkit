---
"prettier-plugin-mmd": patch
---

Print the statements around a `gantt` `includes` or `excludes` statement with a
blank list on lines of their own: `inclusiveEndDates excludes  %%{x}%%` becomes
`inclusiveEndDates` and `excludes  %%{x}%%` on two lines.
