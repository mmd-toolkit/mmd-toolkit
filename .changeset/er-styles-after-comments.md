---
"prettier-plugin-mmd": minor
---

Print the styles of an `erDiagram` `classDef` or `style` statement that has a
comment or a directive before them as those of any other:
`style A %%{x}%% fill:red` becomes `style A %%{x}%% fill: red`. They were left
as written because a comment or a directive was taken as a reason to change
nothing in such a statement, so one style came out in two forms that mermaid.js
draws the same. Now the styles after a comment or a directive are printed in
that one form, while one that stands among the styles still keeps them as
written, such as `style A fill :red, %%{x}%%stroke:blue`.
