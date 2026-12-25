---
"prettier-plugin-mmd": patch
---

Fix `gantt` sections whose colons were lined up although a line then ran past
`printWidth`, or only on a second formatting: `:a1,a2` now counts as `: a1, a2`,
the text that is printed.
