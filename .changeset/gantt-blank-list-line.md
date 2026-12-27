---
"prettier-plugin-mmd": patch
---

Keep a whitespace-only list on a later line after `includes` or `excludes` in
`gantt`, also after a comment, so mermaid.js can read it (previously
`includes\n\n`, now `includes\n \n`).
