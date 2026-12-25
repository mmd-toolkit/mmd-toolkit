---
"prettier-plugin-mmd": patch
---

Keep a line as written where printing its `accDescr` block with a colon would
add a `;` that mermaid.js ignores to the description:
`A-->click;style A fill:#f00,stroke:red;accDescr {d};` in a flowchart now stays
as it is, and the description stays `d`.
