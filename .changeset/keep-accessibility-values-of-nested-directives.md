---
"prettier-plugin-mmd": patch
---

Keep the rest of a `pie` or `gitGraph` diagram as written after an empty
`accTitle:` or `accDescr:` line where mermaid.js 10.9.8 reads it differently
once formatted: under an empty `accTitle:`, `"a":1` stays where a directive
inside a directive leaves text that does not parse, and `"opening`, a line
break, and `":1` stays where a label over two lines follows.
