---
"prettier-plugin-mmd": patch
---

Keep a `swimlane` link as written where its node cannot follow `|a|`, instead of
printing text that mermaid.js rejects: where a line break follows the closing
arrow, and where two spaces follow it on a line that is kept as written, such as
one that ends with `;;`.
