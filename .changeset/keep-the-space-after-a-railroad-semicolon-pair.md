---
"prettier-plugin-mmd": patch
---

Fix a `railroad-abnf` diagram that formatting turned into text that mermaid.js
rejects: in `accDescr{style:#x};;` followed by a space, that space after the
`;;` is now kept.
