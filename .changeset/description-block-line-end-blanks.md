---
"prettier-plugin-mmd": minor
---

Drop the spaces and tabs at the end of the lines of text of an `accDescr { … }`
block in every diagram type except `eventmodeling`. Since 0.3.0 they had been
kept as a part of the text, so a formatted file still had lines that end with
spaces. They stay where mermaid.js reads the lines as the name of a node, as in
a `subgraph`.
