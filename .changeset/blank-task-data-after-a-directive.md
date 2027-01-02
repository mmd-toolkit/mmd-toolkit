---
"prettier-plugin-mmd": minor
---

Print a `journey` or `gantt` task whose data is only whitespace after a
directive as one with a space after its colon: `A:%%{init: {}}%%` with a space
at its end becomes `A: %%{init: {}}%%` in a user journey.
