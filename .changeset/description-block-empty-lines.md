---
"prettier-plugin-mmd": minor
---

Print a run of empty lines inside an `accDescr { … }` block or the `@{ … }`
metadata of a `usecase` diagram as one, and none at its start or its end.
Earlier versions kept them as a part of the text, so a block could open with an
empty line or hold two in a row. They stay where mermaid.js reads the lines as
the name of a node, as in a `subgraph`.
