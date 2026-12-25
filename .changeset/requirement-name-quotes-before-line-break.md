---
"prettier-plugin-mmd": patch
---

Keep the quotes of a `requirementDiagram` name, and of a class after `:::`,
before a line break that stays in the statement: `requirement "a" %%{x}%%` with
`{` after an empty line was printed as `requirement a %%{x}%%`, which mermaid.js
rejects.
