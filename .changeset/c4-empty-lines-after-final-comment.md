---
"prettier-plugin-mmd": minor
---

Drop the empty lines that follow a comment at the end of a C4 diagram, and print
one where a run of them follows a comment after the `}` of an `accDescr` block.
They were all kept, but mermaid.js draws the same without them.
