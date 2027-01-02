---
"prettier-plugin-mmd": minor
---

Print the spaces and tabs beside a directive in a title or an accessibility line
of diagrams such as `pie`, `gantt`, and `sequenceDiagram` as one space:
`title Alpha  %%{x}%%  Beta` becomes `title Alpha %%{x}%% Beta`. 0.6.0, which
began to print other runs as one space, kept these because mermaid.js reads them
as a part of the title, but no figure shows more than one space there, so such a
line kept spacing that no reader sees. They are now one space, as is a no-break
space that no figure shows, such as one before the first directive of a `pie`
title, while spacing inside an `accTitle` that a tooltip shows, such as in a
`pie` diagram, still stays as written.
