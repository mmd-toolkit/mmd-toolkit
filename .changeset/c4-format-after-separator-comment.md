---
"prettier-plugin-mmd": patch
---

Keep a `C4` boundary's `{` on its own line where a comment follows it, and
format in one pass the lines after a comment that a U+2028 or U+2029 separates
from that `{` or from an `accDescr { }` block with a text, unless the block
holds `;;`. For example, `accDescr {} { %% c` after `Boundary(b,"B")` was
printed as `Boundary(b, "B") accDescr {} { %% c`, which mermaid.js rejects, and
is now kept on its own line.
