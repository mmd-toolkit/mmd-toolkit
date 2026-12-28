---
"prettier-plugin-mmd": minor
---

Leave out a U+2028 or U+2029 at the end of a `gantt` date format: `dateFormat`,
`YYYY-MM-DD`, a space, and a U+2028 is now printed `dateFormat YYYY-MM-DD`.
Earlier versions kept it as a character of the text, which left a character that
draws nothing and that editors may not show. A date format of `D`, which is read
otherwise with it, keeps it.
