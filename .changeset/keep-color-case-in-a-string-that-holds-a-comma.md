---
"prettier-plugin-mmd": patch
---

Keep the case of a hexadecimal color in a style where CSS can read it as a text:
in a quoted string or `url(` that holds a `,`, in a string whose quotes are
written `#34;` or `#quot;`, and where a selector written by a `classDef` of a
`block` diagram compares `style`, `fill`, or `stroke`.
`classDef c --x:"a,#ABC b"` keeps `#ABC`, which was printed `#abc` and so
changed a text that `themeCSS` can draw from it.
