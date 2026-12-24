---
"prettier-plugin-mmd": minor
---

Indent a class diagram's `accDescr` block that opens on the header line one
level, not two: its `}` now stands under `classDiagram`. Earlier versions
printed it as if the statement stood on a line of its own, which left the `}`
two spaces in under no line that opens a block; it now lines up with the header
as the `}` of any block does, and mermaid.js still draws the same description.
