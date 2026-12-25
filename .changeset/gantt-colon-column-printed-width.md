---
"prettier-plugin-mmd": patch
---

Fix `gantt` and `journey` sections whose colons were lined up past `printWidth`,
only on a second formatting, or not where the lines fit: each line now counts as
it is printed, such as `: a1, a2` for `:a1,a2`.
