---
"prettier-plugin-mmd": minor
---

Print the spaces and tabs before a directive that holds a U+2028 or U+2029 as
one space also in an `accDescr:` line, a `gantt` `axisFormat`, a `timeline`
event, and other texts that kept them: `accDescr: T  %%{init: {`, U+2028, `}}%%`
gets one space before the directive. 0.11.1 kept two spaces there in
`quadrantChart`, `gantt`, and `journey` diagrams because some versions of
mermaid.js put both into the description, so the source kept spacing that no
screen reader reads out. The new form prints one space, which a screen reader
reads as it read two.
