---
"prettier-plugin-mmd": minor
---

Print the value of a `direction` statement of a class, ER, requirement, or state
diagram on the line of `direction` after a directive: in an `erDiagram`,
`direction %%{init: {}}%%` with `TB` on the next line is now printed
`direction %%{init: {}}%% TB`. Earlier versions kept that line break, though a
line break after a directive is joined elsewhere.
