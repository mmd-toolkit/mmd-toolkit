---
"prettier-plugin-mmd": patch
---

Keep the quotes of a string of a Wardley map as written where another quote
changes what the map draws: `component 'c-d' [0.4, 0.7]` after
`note "<b =" [0.5, 0.5]` keeps its `'`, which had become `"` since 0.6.0.
mermaid.js rewrites what it reads as an HTML tag, across statements too, so the
map then showed another name.
