---
"prettier-plugin-mmd": minor
---

Print one space before a directive that a U+2028 or a U+2029 cuts, and leave out
the spaces after it at the end of a line, in more texts, such as an `accDescr:`,
a `gantt` `axisFormat`, a `timeline` period or event, a `sequenceDiagram`
message, a quoted `gitGraph` tag, or an `ishikawa` node:
`accDescr: T  %%{init: {`, U+2028, and `}}%%` becomes `accDescr: T %%{init: {`,
U+2028, and `}}%%`. 0.11.0 kept two spaces there in the `accDescr:` of
`quadrantChart`, `gantt`, and `journey` diagrams because some versions of
mermaid.js put both into the description, so the source kept spacing that no
screen reader reads out. The new form prints one space, which a screen reader
reads as it reads two, and a run that mermaid.js shows, such as in an `accTitle`
tooltip, stays as written.
