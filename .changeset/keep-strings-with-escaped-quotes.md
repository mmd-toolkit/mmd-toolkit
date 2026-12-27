---
"prettier-plugin-mmd": patch
---

Keep the rest of a `pie` or `gitGraph` diagram as written from a string with an
escaped quote that mermaid.js 10.9.8, which reads no escape, may read past. For
example, the lines `"A\":1`, `":2`, and `accDescr: " :3` of a `pie` chart are no
longer changed.
