---
"prettier-plugin-mmd": minor
---

Print the spaces and tabs in a title or an accessibility line that holds a
directive, of diagrams such as `pie`, `gantt`, and `flowchart`, as one space:
`title Alpha   Beta  %%{x}%%  Gamma` becomes `title Alpha Beta %%{x}%% Gamma`.
0.6.0, which began to print other runs as one space, kept these because
mermaid.js reads them as a part of the text, but no figure shows more than one
space there, so such a line kept spacing that no reader sees. They are now one
space, since mermaid.js removes the directive before it reads the text, as is a
no-break space that no figure shows, such as one before the first directive of a
`pie` title, while spacing inside an `accTitle` that a tooltip shows, such as in
a `pie` diagram, still stays as written.
