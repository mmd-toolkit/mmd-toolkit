---
"prettier-plugin-mmd": patch
---

Fix block, ER, requirement, sequence, state, and XY chart statements with a `;`
before a line break changing again on a second formatting: in an ER diagram,
`style A x:#y, %%{x}%%;` followed by a line `:a` is now printed
`style A x:#y, %%{x}%%;:a` at once.
