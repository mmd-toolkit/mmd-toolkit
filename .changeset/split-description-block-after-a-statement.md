---
"prettier-plugin-mmd": patch
---

Print an `accDescr` block that leaves the line of another statement in its final
form at once: `A->>B: hi;accDescr {style:#x; ` (a space at the end) and `c}` on
the next line of a `sequenceDiagram` now give the message and the block with its
braces on lines of their own, where a second formatting changed the output. The
same holds in `flowchart`, `agentflow-beta`, `quadrantChart`, and `xychart`.
