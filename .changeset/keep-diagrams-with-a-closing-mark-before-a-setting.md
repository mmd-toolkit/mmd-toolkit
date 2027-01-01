---
"prettier-plugin-mmd": patch
---

Keep a diagram as written where it holds `%%}%%` before the end of an `init`,
`initialize`, or `wrap` directive. Adding or removing a line break there could
change the settings that mermaid.js reads.
