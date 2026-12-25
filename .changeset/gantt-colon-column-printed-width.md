---
"prettier-plugin-mmd": patch
---

Fix `gantt` sections whose colons were lined up although a line then ran past
`printWidth`. The width of each line is now measured as it is printed, with the
space that is added after a `,`.
