---
"prettier-plugin-mmd": patch
---

Keep the text that mermaid.js 10.9.8 reads as an accessibility title or
description after an inline comment in `pie` and `gitGraph` diagrams, so the row
after `pie accDescr: %% note` and `accTitle:` stays `"a":1` instead of becoming
`"a": 1`.
