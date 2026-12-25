---
"prettier-plugin-mmd": patch
---

Keep the text that mermaid.js 10.9.8 reads as an accessibility title or
description in `pie` and `gitGraph` diagrams after an inline comment or a line
of `%%` or `%%{}%%` alone, so the row after `pie accDescr: %% note` and
`accTitle:` stays `"a":1` instead of becoming `"a": 1`.
