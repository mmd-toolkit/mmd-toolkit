---
"prettier-plugin-mmd": patch
---

Keep the function that a `click` call of a `gantt` chart runs where a comment
line stands between its name and its `(`: in `click a call f`, `%% c`, and
`(a , b)`, the last line is no longer indented, since mermaid.js reads spaces
there as part of the name.
