---
"prettier-plugin-mmd": patch
---

Keep class lists and colors as written where the formatter cannot read the
frontmatter, as with a key `[x]`: where its `themeCSS` selects
`[fill="rgb(1,2,3)"]`, `rect rgb(1,2,3)` is no longer printed
`rect rgb(1, 2, 3)`.
