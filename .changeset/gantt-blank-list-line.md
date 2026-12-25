---
"prettier-plugin-mmd": patch
---

Keep a whitespace-only list on the line after `includes` or `excludes` in
`gantt` so mermaid.js can read it (previously `includes\n\n`, now
`includes\n \n`).
