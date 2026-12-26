---
"prettier-plugin-mmd": patch
---

Keep the rest of a `pie` or `gitGraph` diagram as written where mermaid.js
10.9.8 reads it in another way: from a directive inside a directive, from a
hidden YAML block where formatting would change a string, a description, or the
statements after a section's end, or after an empty `accTitle:` or `accDescr:`
line that takes the first line of a statement over several lines. For example,
`"a" : 1` below `%%{%%{x}%%y}%%` is no longer printed as `"a": 1`.
