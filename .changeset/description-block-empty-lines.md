---
"prettier-plugin-mmd": minor
---

Print a run of empty lines in an `accDescr { … }` block as one empty line, and
none at its start or its end. They had been kept as a part of the text, so a
block could open with an empty line or hold two in a row. They stay between the
lines of text in a `subgraph` or in an agentflow `flow` or `global` body, where
mermaid.js reads the text as the name of a node.
