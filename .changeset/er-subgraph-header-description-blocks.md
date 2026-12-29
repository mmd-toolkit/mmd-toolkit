---
"prettier-plugin-mmd": minor
---

Print the empty description blocks on the line of an `erDiagram` `subgraph`
header on lines of their own: `subgraph S accDescr {}` becomes `subgraph S` with
`accDescr {}` on the next line. Earlier versions kept them on the header line as
written, so that one line held both the header and statements of the body. Each
block now stands on its own line like the other statements of the body, and a
line that holds a `;`, such as `subgraph S["a;b"] accDescr {}`, still stays
together.
