---
"prettier-plugin-mmd": minor
---

Leave out the spaces after the `}` of an `eventmodeling` data block: a line `}`
followed by two spaces becomes `}`. Earlier versions kept them because
mermaid.js reads a line break right after the `}` as a part of the block, which
left spaces at the end of a line, although the block is drawn the same.
