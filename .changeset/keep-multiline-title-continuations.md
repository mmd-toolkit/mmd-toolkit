---
"prettier-plugin-mmd": patch
---

Fix titles, accessibility text, and names of slices changed by formatting
multiline `pie` labels and `gitGraph` strings in mermaid.js 10.9.8: a later line
`accTitle : x":1` stays as written instead of becoming `accTitle : x": 1`.
