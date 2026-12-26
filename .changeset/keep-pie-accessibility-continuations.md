---
"prettier-plugin-mmd": patch
---

Fix accessibility text that mermaid.js 10.9.8 reads differently after `pie` and
`gitGraph` diagrams are formatted: a later label line `accTitle: x":1` stays as
written instead of becoming `accTitle: x": 1`.
