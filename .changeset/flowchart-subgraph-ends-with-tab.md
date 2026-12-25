---
"prettier-plugin-mmd": patch
---

Fix a `flowchart` line that needed two runs to settle where two `end` on it have
a tab or several spaces between them, after blocks on the line of a header:
`subgraph "style:#x"accDescr {};accDescr {};end  end` is now split into lines at
once.
