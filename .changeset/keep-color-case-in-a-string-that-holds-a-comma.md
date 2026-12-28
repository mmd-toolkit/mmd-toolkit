---
"prettier-plugin-mmd": patch
---

Keep the case of a hexadecimal color in a quoted string or `url(` that holds a
`,` in a style: `classDef c --x:"a,#ABC b"` keeps `#ABC`, which was printed
`#abc` and so changed a text that `themeCSS` can draw from it.
