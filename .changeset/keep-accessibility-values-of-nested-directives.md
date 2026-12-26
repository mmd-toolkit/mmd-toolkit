---
"prettier-plugin-mmd": patch
---

Keep the rest of a `pie` or `gitGraph` diagram as written where mermaid.js
10.9.8 reads it in another way: from a directive inside a directive, from a
hidden YAML block that holds a `"` where that version reads a `---` as the value
of an empty `accTitle:` or `accDescr:` line or of `title---`, or after an empty
`accTitle:` or `accDescr:` line that takes the first line of a statement over
several lines. For example, `"a" : 1` below `%%{%%{x}%%y}%%` is no longer
printed as `"a": 1`.
